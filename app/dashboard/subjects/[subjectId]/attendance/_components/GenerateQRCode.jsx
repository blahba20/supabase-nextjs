"use client";
import React, { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { QrCode } from "lucide-react";
import { supabase } from "@/utils/supabase/client";
import toast from "react-hot-toast";
import { format } from "date-fns";

const GenerateQR = ({ onAttendanceLogged, subjectId }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [qrToken, setQrToken] = useState("");
  const [expiresAt, setExpiresAt] = useState(null);
  const [timeLeft, setTimeLeft] = useState("");
  const [attendanceCodeId, setAttendanceCodeId] = useState(null);
  const [user, setUser] = useState(null);

  // Fetch user with Supabase auth
  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      
      setUser(user);
    };

    fetchUser();
  }, []);

  const handleGenerateQR = async () => {
    try {
      const today = format(new Date(), "yyyy-MM-dd");
      // Generate a 6-character random code
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      // Store full token in state for QR display
      const fullToken = `${subjectId}|${code}`;
      const expiration = Date.now() + 2 * 60 * 1000; // 2 minutes for better usability

      // Check for existing active codes and deactivate them
      const { data: existingCodes, error: fetchError } = await supabase
        .from("attendance_codes")
        .select('id')
        .eq('class_id', subjectId)
        .eq('is_active', true);

      if (fetchError) {
        console.error('Error checking existing codes:', fetchError);
      } else if (existingCodes && existingCodes.length > 0) {
        // Deactivate existing codes
        const { error: updateError } = await supabase
          .from('attendance_codes')
          .update({ is_active: false })
          .in('id', existingCodes.map(code => code.id));

        if (updateError) {
          console.error('Error deactivating existing codes:', updateError);
        }
      }

      // Save the code to attendance_codes table
      const { data: savedCode, error: saveError } = await supabase
        .from("attendance_codes")
        .insert({
          class_id: subjectId, // Use the subjectId directly as it's the primary key from class_information
          code: code,
          is_active: true,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (saveError) {
        console.error("Database error:", saveError);
        toast.error(`Failed to save QR code: ${saveError.message}`, {
          duration: 3000,
        });
        return;
      }

      if (!savedCode) {
        toast.error("Failed to generate QR code", {
          duration: 3000,
        });
        return;
      }

      setQrToken(fullToken);
      setExpiresAt(expiration);
      // Store the attendance code ID in state for later use
      setAttendanceCodeId(savedCode.id);
      setIsDialogOpen(true);
    } catch (error) {
      console.error("Unexpected error:", error);
      toast.error("An unexpected error occurred", {
        duration: 3000,
      });
    }
  };

  //  Countdown Timer
  useEffect(() => {
    if (!expiresAt || !attendanceCodeId) return;

    const interval = setInterval(() => {
      const remaining = expiresAt - Date.now();

      if (remaining <= 0) {
        setTimeLeft("Expired");
        clearInterval(interval);
        
        // Deactivate the QR code in the database when it expires
        const deactivateCode = async () => {
          try {
            const { error } = await supabase
              .from('attendance_codes')
              .update({ is_active: false })
              .eq('id', attendanceCodeId);
              
            if (error) {
              console.error('Error deactivating expired code:', error);
            }
          } catch (err) {
            console.error('Failed to deactivate expired code:', err);
          }
        };
        
        deactivateCode();
      } else {
        const mins = Math.floor(remaining / 60000);
        const secs = Math.floor((remaining % 60000) / 1000);
        setTimeLeft(`${mins}:${secs.toString().padStart(2, "0")}`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, attendanceCodeId, supabase]);

  // Auto-mark absent after expiration
  useEffect(() => {
    if (!expiresAt || !qrToken) return;

    const timeout = setTimeout(async () => {
      // Deactivate the QR code
      const code = qrToken.split("|")[1]; // Get the 6-character code part
      const { error: updateError } = await supabase
        .from("attendance_codes")
        .update({ is_active: false })
        .eq("code", code)
        .eq("class_id", parseInt(subjectId));

      if (updateError) {
        console.error("Failed to deactivate QR code:", updateError.message);
      }

      const today = format(new Date(), "yyyy-MM-dd");

      // Fetch all enrolled students for this class
      const { data: enrollments, error: enrollmentError } = await supabase
        .from("enrollments")
        .select(
          `
          student_id,
          students!enrollments_student_id_fkey (
            id,
            studentId,
            first_name,
            last_name
          )
        `
        )
        .eq("class_id", subjectId)
        .eq("status", "active");

      if (enrollmentError) {
        toast.error("Failed to fetch students:", enrollmentError.message, {
          duration: 3000,
        });
        return;
      }

      // 2. Get today's attendance logs
      const { data: logs, error: logsError } = await supabase
        .from("attendance")
        .select("student_id")
        .gte("timestamp", `${today}T00:00:00Z`)
        .lt("timestamp", `${today}T23:59:59Z`);

      if (logsError) {
        toast.error("Failed to fetch logs:", logsError.message, {
          duration: 3000,
        });
        return;
      }

      const presentIds = new Set(logs.map((log) => log.student_id));

      // 3. Filter out students who did NOT scan
      const absentStudents = enrollments.filter(
        (enrollment) => !presentIds.has(enrollment.student_id)
      );

      // 4. Insert absentees into attendance table
      const inserts = absentStudents.map((enrollment) => ({
        student_id: enrollment.student_id,
        status: "absent",
        attendance_code_id: attendanceCodeId,
        timestamp: new Date().toISOString(),
      }));

      if (inserts.length > 0) {
        const { error: insertError } = await supabase
          .from("attendance")
          .insert(inserts);

        if (insertError) {
          toast.error("Failed to mark absentees:", insertError.message, {
            duration: 3000,
          });
        } else {
          // Notify parent component to update UI for each absent student
          if (typeof onAttendanceLogged === "function") {
            const today = format(new Date(), "yyyy-MM-dd");
            absentStudents.forEach((enrollment) => {
              // Find the student's ID from the enrollment record
              const studentId =
                enrollment.students?.studentId || enrollment.student_id;
              if (studentId) {
                onAttendanceLogged({
                  studentId: studentId,
                  date: today,
                  status: false,
                  attendance_code_id: attendanceCodeId,
                });
              }
            });
          }
        }
      }
    }, expiresAt - Date.now());

    return () => clearTimeout(timeout);
  }, [expiresAt, qrToken, onAttendanceLogged, attendanceCodeId, subjectId]);

  // Function removed as it's no longer needed

  if (!user) {
    return <div className="hidden">Loading...</div>;
  }

  return (
    <div>
      <button
        onClick={handleGenerateQR}
        className="px-8 py-2.5 font-semibold text-white rounded-lg cursor-pointer shadow-sm bg-[#27568b] hover:bg-[#21446b] transition duration-300 outline-[2px] -outline-offset-[2px] outline-[#dedede] inline-flex items-center gap-1.5 text-sm"
      >
        <QrCode size={20} />
        Generate QR
      </button>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="border-none custome-border">
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold tracking-tight text-center mb-2">
              Scan to Mark Attendance
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4">
            <QRCodeSVG value={qrToken} size={400} />
            <p className="text-center text-muted-foreground">
              Expires in: <span className="font-semibold">{timeLeft}</span>
            </p>
            {(timeLeft === "Expired" || timeLeft === "Ended") && (
              <p className="text-red-500 text-sm font-medium">
                {timeLeft === "Expired" ? "This QR Code has expired." : "This QR session has ended."}
              </p>
            )}
            {qrToken && timeLeft !== "Expired" && timeLeft !== "Ended" && (
              <button
                  onClick={async () => {
                    try {
                      // Deactivate the QR code
                      const { error } = await supabase
                        .from('attendance_codes')
                        .update({ is_active: false })
                        .eq('id', attendanceCodeId);
                        
                      if (error) {
                        console.error('Error ending QR session:', error);
                        toast.error(`Failed to end QR session: ${error.message}`, {
                          duration: 3000,
                        });
                        return;
                      }
                      
                      toast.success('QR session ended successfully', {
                        duration: 3000,
                      });
                      setTimeLeft('Ended');
                      setIsDialogOpen(false);
                    } catch (err) {
                      console.error('Failed to end QR session:', err);
                      toast.error('An unexpected error occurred', {
                        duration: 3000,
                      });
                    }
                  }}
                  className="mt-4 text-white bg-red-600 px-4 py-2 rounded hover:bg-red-700 text-sm"
                >
                  End QR Session
                </button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GenerateQR;
