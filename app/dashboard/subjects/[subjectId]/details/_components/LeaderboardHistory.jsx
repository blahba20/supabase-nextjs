"use client";
import React, { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { Medal } from "lucide-react";
import { twMerge } from "tailwind-merge";

const LeaderboardHistory = ({ subjectId, selectedComponent }) => {
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    if (subjectId && selectedComponent) {
      fetchLeaderboard();
    }
  }, [subjectId, selectedComponent]);

  const fetchLeaderboard = async () => {
    // Step 1: Get latest assessment for selected class and component
    const { data: assessments, error: assessError } = await supabase
      .from("assessment")
      .select("id, total_points")
      .eq("classId", subjectId)
      .eq("course_components", selectedComponent)
      .order("createdAt", { ascending: false })
      .limit(1);

    if (assessError) {
      console.error("Assessment error:", assessError.message);
      return;
    }

    const assessment = assessments?.[0];
    if (!assessment) return;

    // Step 2: Get submissions for that assessment
    const { data: submissions, error: subError } = await supabase
      .from("assessment_submission")
      .select("studentId, score")
      .eq("assessmentId", assessment.id);

    if (subError) {
      console.error("Submission error:", subError.message);
      return;
    }

    if (!submissions.length) {
      setLeaderboard([]);
      return;
    }

    // Step 3: Get student details
    const studentIds = submissions.map((s) => s.studentId);
    const { data: students, error: studentError } = await supabase
      .from("c_students")
      .select("studentId, name")
      .in("studentId", studentIds);

    if (studentError) {
      console.error("Student fetch error:", studentError.message);
      return;
    }

    // Step 4: Merge and sort by score
    const merged = submissions
      .map((sub) => {
        const student = students.find((s) => s.studentId === sub.studentId);
        return {
          name: student?.name || "Unknown",
          studentId: sub.studentId,
          score: `${sub.score}/${assessment.total_points}`,
          numericScore: sub.score,
        };
      })
      .sort((a, b) => b.numericScore - a.numericScore);

    setLeaderboard(merged);
  };

  const getMedalColor = (rank) => {
    if (rank === 0) return "text-yellow-500";
    if (rank === 1) return "text-gray-500";
    if (rank === 2) return "text-orange-500";
    return "";
  };

  return (
    <div className="grid grid-cols-3 gap-3 bg-[#fcfcfc] border border-gray-300 rounded-md p-6">
      {leaderboard.map((item, index) => (
        <div
          key={index}
          className={twMerge(
            "bg-white px-4 py-2.5 rounded-md shadow-md border border-gray-300",
            index === 0 && "bg-yellow-100",
            index === 1 && "bg-gray-100",
            index === 2 && "bg-orange-100"
          )}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-2">
              {index < 3 ? (
                <Medal
                  size={28}
                  className={getMedalColor(index)}
                  strokeWidth={2}
                />
              ) : (
                <span className="text-xs font-semibold">{index + 1}.</span>
              )}
              <div>
                <h4 className="font-semibold tracking-tight text-sm">
                  {item.name}
                </h4>
                <p className="text-xs text-muted-foreground">
                  {item.studentId}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-muted-foreground">
              {item.score}
            </span>
          </div>
        </div>
      ))}
      {leaderboard.length === 0 && (
        <p className="text-sm text-muted-foreground">No submissions found.</p>
      )}
    </div>
  );
};

export default LeaderboardHistory;
