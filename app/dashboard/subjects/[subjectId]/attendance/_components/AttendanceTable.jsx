"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Search,
  User,
  Users,
  ArrowUpDown,
  CalendarDays,
  ChevronDown,
} from "lucide-react";
import dynamic from "next/dynamic";
const Pagination = dynamic(() => import("@/app/props/Pagination"));
import { Input } from "@/components/ui/input";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { supabase } from "@/utils/supabase/client";
import toast from "react-hot-toast";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
const GenerateQR = dynamic(() => import("./GenerateQRCode"));

const columnHelper = createColumnHelper();

const AttendanceTable = ({ subjectId }) => {
  const now = new Date();
  const [currentDate, setCurrentDate] = useState(now);
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState([]);
  const selectedYear = currentDate.getFullYear();
  const selectedMonth = currentDate.getMonth();
  const [studentLogs, setStudentLogs] = useState([]);
  const [studentInfo, setStudentInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Fetch user with Supabase auth
  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      
      setUser(user);
      setIsLoaded(true);
    };

    fetchUser();
  }, []);

  // Attendance Logs
  const fetchAttendanceLogs = async () => {
    setLoading(true);
    try {
      // Convert subjectId to integer if it is a string
      const classId = typeof subjectId === "string" ? parseInt(subjectId) : subjectId;
      console.log("Fetching attendance data for class ID:", classId);
      
      // Verify the class exists in class_information by its id (primary key)
      const { data: classData, error: classError } = await supabase
        .from("class_information")
        .select("id, subject, code")
        .eq("id", classId)
        .single();
      
      if (classError) {
        console.error("Error verifying class information:", classError);
        toast.error("Error verifying class information.", {
          duration: 3000,
        });
        setLoading(false);
        return;
      }
      
      console.log("Class verified:", classData);
      
      // Fetch active enrollments for this class by joining students table
      const { data: enrollments, error: enrollmentError } = await supabase
        .from("enrollments")
        .select(`
          id, 
          student_id, 
          status, 
          students!enrollments_student_id_fkey ( 
            id, 
            student_id, 
            first_name, 
            middle_name, 
            last_name 
          ) 
        `)
        .eq("class_id", classId)
        .eq("status", "active");
      
      if (enrollmentError) {
        console.error("Error fetching active enrollments:", enrollmentError);
        toast.error("Error fetching active enrollments.", {
          duration: 3000,
        });
        setLoading(false);
        return;
      }
      
      console.log("Fetched enrollments:", enrollments);
      
      // Fetch attendance data from the attendance table
      const { data: attendanceData, error: attendanceError } = await supabase
        .from("attendance")
        .select(`
          id,
          student_id,
          attendance_code_id,
          status,
          timestamp,
          attendance_codes!attendance_attendance_code_id_fkey(
            id,
            class_id,
            code,
            created_at
          )
        `)
        .in(
          "student_id", 
          enrollments.map(e => e.students.id)
        )
        .eq("attendance_codes.class_id", classId);
      
      if (attendanceError) {
        console.error("Error fetching attendance data:", attendanceError);
        toast.error("Error fetching attendance data.", {
          duration: 3000,
        });
        setLoading(false);
        return;
      }
      
      console.log("Fetched attendance data:", attendanceData);
      
      // Map attendance data per student
      const logMap = {};
      attendanceData.forEach(({ student_id, timestamp, status, attendance_codes }) => {
        const date = new Date(timestamp);
        const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
        
        if (!logMap[student_id]) logMap[student_id] = {};
        logMap[student_id][dateKey] = status === "present" ? "✓" : "✗";
      });
      
      // Transform results into the table's required structure
      const result = enrollments
        .filter(e => e.students)
        .map(e => {
          const studentName = [
            e.students.first_name,
            e.students.middle_name,
            e.students.last_name
          ]
            .filter(Boolean)
            .join(" ")
            .trim() || "N/A";
            
          return {
            studentId: e.students.student_id,
            name: studentName,
            attendance: logMap[e.students.id] || {},
          };
        });
      
      console.log("Transformed attendance data:", result);
      setStudentLogs(result);
    } catch (error) {
      console.error("Error in fetchAttendanceLogs:", error);
      toast.error("Something went wrong while loading attendance data.", {
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const updateStudentAttendance = ({ studentId, date, status }) => {
    setStudentLogs((prevLogs) =>
      prevLogs.map((student) => {
        if (student.studentId === studentId) {
          return {
            ...student,
            attendance: {
              ...student.attendance,
              [date]: status ? "✓" : "✗",
            },
          };
        }
        return student;
      })
    );
  };

  useEffect(() => {
    if (user?.id) {
      fetchAttendanceLogs();
      fetchStudentInfo();
    }
  }, [user?.id, selectedYear, selectedMonth, currentDate]);

  const fetchStudentInfo = async () => {
    const { data: student, error } = await supabase
      .from("c_students")
      .select("studentId, name")
      .eq("userId", user.id)
      .eq("classId", subjectId)
      .maybeSingle();

    if (error) {
      console.log("Failed to fetch student info");
      return;
    }

    setStudentInfo(student);
  };

  const { filteredAttendanceData, columns } = useMemo(() => {
    const generateDays = (year, month) => {
      const numDays = new Date(year, month + 1, 0).getDate();
      return Array.from({ length: numDays }, (_, i) => i + 1);
    };

    const dayColumns = generateDays(selectedYear, selectedMonth).map((day) => {
      const dateKey = `${selectedYear}-${String(selectedMonth + 1).padStart(
        2,
        "0"
      )}-${String(day).padStart(2, "0")}`;
      return columnHelper.accessor((row) => row.attendance?.[dateKey] ?? "", {
        id: `day-${day}`,
        header: () => <div className="text-white text-center">{day}</div>,
        cell: (info) => {
          const value = info.getValue();
          return (
            <div className="text-center font-bold">
              {value === "✓" ? (
                <span className="text-green-600">✓</span>
              ) : value === "✗" ? (
                <span className="text-red-600">✗</span>
              ) : (
                ""
              )}
            </div>
          );
        },
      });
    });

    const filteredAttendanceData = studentLogs.map((student) => {
      const filteredAttendance = Object.entries(student.attendance || {})
        .filter(([date]) => {
          const d = new Date(date);
          return (
            d.getFullYear() === selectedYear && d.getMonth() === selectedMonth
          );
        })
        .reduce((acc, [date, status]) => {
          acc[date] = status;
          return acc;
        }, {});

      return {
        ...student,
        attendance: filteredAttendance,
      };
    });

    const columns = [
      columnHelper.accessor("studentId", {
        id: "studentId",
        header: () => (
          <span className="flex items-center gap-2 w-28">
            <Users size={16} className="text-white" /> Student ID
          </span>
        ),
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("name", {
        id: "name",
        header: () => (
          <span className="flex items-center gap-2 w-40">
            <User size={16} className="text-white" /> Name
          </span>
        ),
        cell: (info) => info.getValue(),
      }),
      ...dayColumns,
    ];

    return { filteredAttendanceData, columns };
  }, [studentLogs, selectedYear, selectedMonth]);

  const table = useReactTable({
    data: filteredAttendanceData,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const handleDateClick = (arg) => {
    const date = new Date(arg.dateStr);
    setCurrentDate(date);
  };

  if (!isLoaded) {
    return (
      <div className="flex gap-4">
        <Skeleton className="w-72 h-[95vh] bg-white shadow-sm rounded-l sticky top-4">
          <div className="p-4">
            <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-md"></Skeleton>
            <div className="flex flex-col gap-6 mt-14 mb-20">
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
            </div>
            <Skeleton className="w-full h-14 bg-[#f5f5f5] p-2">
              <Skeleton className="w-10 h-10 bg-white rounded-md"></Skeleton>
            </Skeleton>
          </div>
        </Skeleton>
        <div className="w-full space-y-4">
          <Skeleton className="h-8 w-52 bg-white rounded-full"></Skeleton>
          <Skeleton className="h-96 w-full bg-white shadow-sm rounded-lg">
            <div className="flex justify-between items-center p-4">
              <Skeleton className="h-10 w-96 bg-[#f5f5f5] rounded-md"></Skeleton>
              <div className="flex gap-2">
                <Skeleton className="h-10 w-40 bg-[#f5f5f5] rounded-md"></Skeleton>
                <Skeleton className="h-10 w-40 bg-[#f5f5f5] rounded-md"></Skeleton>
              </div>
            </div>
          </Skeleton>
        </div>
      </div>
    );
  }

  return (
    <section>
      <div>
        <h2 className="text-[1.8rem] font-semibold tracking-tighter mb-4">
          Attendance
        </h2>
        <div className="w-[1078px]">
          <div className="rounded-lg overflow-hidden border border-t-5 border-t-[#27568b] border-gray-300 shadow-md bg-white">
            <div className="flex justify-between items-center px-4 py-3.5">
              {/* Filter for Student Info */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 size-5" />
                <Input
                  value={globalFilter ?? ""}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  type="text"
                  placeholder="Search Student Info..."
                  className="pl-10 bg-[#f5f5f5] border border-gray-300 w-[400px]"
                />
              </div>
              <div className="flex gap-2">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold tracking-tight text-sm">
                    Filter Applied:
                  </h4>
                  {/* Filter for Monthly */}
                  <Popover>
                    <PopoverTrigger
                      className="inline-flex items-center gap-1"
                      asChild
                    >
                      <button
                        variant="outline"
                        className="px-6 py-2 text-sm bg-[#f5f5f5] shadow-sm border border-gray-200 font-semibold cursor-pointer rounded-md flex items-center gap-2"
                      >
                        <CalendarDays size={20} />
                        {format(
                          new Date(selectedYear, selectedMonth),
                          "MMMM yyyy"
                        )}
                        <ChevronDown size={20} className="ml-2" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="border-none shadow-sm w-full transition duration-300">
                      <div className="w-[900px]">
                        <FullCalendar
                          plugins={[dayGridPlugin, interactionPlugin]}
                          initialView="dayGridMonth"
                          headerToolbar={{
                            left: "today",
                            center: "title",
                            right: "prev,next",
                          }}
                          dateClick={handleDateClick}
                          initialDate={currentDate}
                          height={300}
                          datesSet={(arg) => {
                            const midDate = new Date(
                              (arg.start.getTime() + arg.end.getTime()) / 2
                            );
                            setCurrentDate(midDate);
                          }}
                        />
                      </div>
                    </PopoverContent>
                  </Popover>
                  <GenerateQR
                    onAttendanceLogged={updateStudentAttendance}
                    subjectId={subjectId}
                    studentId={studentInfo?.studentId}
                  />
                </div>
              </div>
            </div>
            <div className="overflow-x-auto custom-scroll">
              {/* Data Table */}
              {loading ? (
                <div className="flex justify-center items-center p-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#27568b]"></div>
                </div>
              ) : (
                <table className="min-w-full">
                  <thead className="bg-[#27568b] border border-[#dedede]/60">
                    {table.getHeaderGroups().map((headerGroup) => (
                      <tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <th
                            key={header.id}
                            className="px-6 py-3 text-[14px] font-semibold text-white uppercase tracking-tight"
                          >
                            <div
                              className={
                                header.column.getCanSort()
                                  ? "cursor-pointer select-none flex items-center"
                                  : ""
                              }
                              onClick={header.column.getToggleSortingHandler()}
                            >
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}

                              {/* Separate Icon */}
                              {["studentId", "name"].includes(
                                header.column.id
                              ) && (
                                <ArrowUpDown
                                  className="ml-2 text-white"
                                  size={14}
                                />
                              )}
                            </div>
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody>
                    {table.getRowModel().rows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={columns.length}
                          className="px-6 py-6 text-center text-sm text-muted-foreground"
                        >
                          No attendance records found for this period.
                        </td>
                      </tr>
                    ) : (
                      table.getRowModel().rows.map((row) => (
                        <tr
                          key={row.id}
                          className="border border-gray-300 bg-white"
                        >
                          {row.getVisibleCells().map((cell) => (
                            <td
                              key={cell.id}
                              className="px-6 py-4 text-sm text-muted-foreground tracking-wide"
                            >
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>
            {!loading && table.getRowModel().rows.length > 0 && (
              <Pagination table={table}>Record Per Page</Pagination>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AttendanceTable;
