"use client";
import React, { useEffect, useState } from "react";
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
  ArrowUpDown,
  Search,
  User,
  Users,
  Calendar,
  FileText,
  Download,
  Filter,
  TrendingUp,
  Award,
} from "lucide-react";
import dynamic from "next/dynamic";
const Pagination = dynamic(() => import("@/app/props/Pagination"));
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/utils/supabase/client";
import toast from "react-hot-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  calculateFinalGrade, 
  calculateAttendanceRate, 
  calculateAssessmentAverage,
  exportGradesToCSV 
} from "./GradeCalculator";
import GradeAnalytics from "./GradeAnalytics";
import GradeDetailModal from "./GradeDetailModal";

const columnHelper = createColumnHelper();

const GradingTable = ({ subjectId }) => {
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [gradeFilter, setGradeFilter] = useState("all");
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
  const [gradingData, setGradingData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [classInfo, setClassInfo] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);


  const columns = [
    columnHelper.accessor("rowNum", {
      id: "rowNum",
      cell: ({ row }) => row.index + 1,
      header: () => <span className="text-white">No.</span>,
      size: 60,
    }),

    columnHelper.accessor("studentId", {
      id: "studentId",
      cell: (info) => (
        <span className="font-medium">{info.getValue()}</span>
      ),
      header: () => (
        <span className="flex items-center gap-2">
          <Users size={16} className="text-white" /> Student ID
        </span>
      ),
    }),

    columnHelper.accessor("name", {
      id: "name",
      cell: (info) => (
        <button
          onClick={() => {
            setSelectedStudent(info.row.original);
            setIsDetailModalOpen(true);
          }}
          className="font-medium text-blue-600 hover:text-blue-800 hover:underline text-left"
        >
          {info.getValue()}
        </button>
      ),
      header: () => (
        <span className="flex items-center gap-2">
          <User size={16} className="text-white" /> Name
        </span>
      ),
    }),

    columnHelper.accessor("attendanceRate", {
      id: "attendanceRate",
      cell: (info) => {
        const rate = info.getValue();
        const colorClass = rate >= 90 ? 'text-green-600' : rate >= 80 ? 'text-blue-600' : rate >= 70 ? 'text-yellow-600' : 'text-red-600';
        return (
          <div className="flex items-center gap-2">
            <Calendar size={14} className={colorClass} />
            <span className={`font-medium ${colorClass}`}>
              {rate.toFixed(1)}%
            </span>
          </div>
        );
      },
      header: () => (
        <span className="flex items-center gap-2">
          <Calendar size={16} className="text-white" /> Attendance
        </span>
      ),
    }),

    columnHelper.accessor("assessmentAverage", {
      id: "assessmentAverage",
      cell: (info) => {
        const avg = info.getValue();
        const colorClass = avg >= 90 ? 'text-green-600' : avg >= 80 ? 'text-blue-600' : avg >= 70 ? 'text-yellow-600' : 'text-red-600';
        return (
          <div className="flex items-center gap-2">
            <FileText size={14} className={colorClass} />
            <span className={`font-medium ${colorClass}`}>
              {avg.toFixed(1)}%
            </span>
          </div>
        );
      },
      header: () => (
        <span className="flex items-center gap-2">
          <FileText size={16} className="text-white" /> Assessments
        </span>
      ),
    }),

    columnHelper.accessor("totalAssessments", {
      id: "totalAssessments",
      cell: (info) => (
        <Badge variant="outline" className="font-medium">
          {info.getValue()} taken
        </Badge>
      ),
      header: () => (
        <span className="flex items-center gap-2">
          <Award size={16} className="text-white" /> Total Tests
        </span>
      ),
    }),

    columnHelper.accessor("finalGrade", {
      id: "finalGrade",
      cell: (info) => {
        const grade = info.getValue();
        return (
          <div className="flex items-center gap-2">
            <Badge className={`${grade.color} border-0 font-bold`}>
              {grade.letter}
            </Badge>
            <span className="text-sm font-medium">
              {grade.numeric.toFixed(1)}%
            </span>
          </div>
        );
      },
      header: () => (
        <span className="flex items-center gap-2">
          <TrendingUp size={16} className="text-white" /> Final Grade
        </span>
      ),
    }),
  ];

  const table = useReactTable({
    data: gradingData,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  useEffect(() => {
    if (user?.id) {
      fetchGradingData();
    }
  }, [user, subjectId]);

  const fetchGradingData = async () => {
    setLoading(true);
    try {
      const classId = typeof subjectId === "string" ? parseInt(subjectId) : subjectId;
      
      // Fetch class information
      const { data: classData, error: classError } = await supabase
        .from("class_information")
        .select("id, subject, code")
        .eq("id", classId)
        .single();
      
      if (classError) {
        console.error("Error fetching class info:", classError);
        toast.error("Error fetching class information.");
        return;
      }
      
      setClassInfo(classData);

      // Fetch active students
      const { data: enrollments, error: enrollmentError } = await supabase
        .from("enrollments")
        .select(`
          id, 
          student_id, 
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
        console.error("Error fetching enrollments:", enrollmentError);
        toast.error("Error fetching student enrollments.");
        return;
      }

      // Process each student's data
      const gradingPromises = enrollments
        .filter(e => e.students)
        .map(async (enrollment) => {
          const student = enrollment.students;
          const studentDbId = student.id;

          // Fetch attendance data
          const { data: attendanceData } = await supabase
            .from("attendance")
            .select("status")
            .eq("student_id", studentDbId);

          const attendanceRate = calculateAttendanceRate(attendanceData);

          // Fetch assessment submissions
          const { data: submissions } = await supabase
            .from("assessment_submission")
            .select("score, assessmentId")
            .eq("student_id", studentDbId);

          const totalAssessments = submissions?.length || 0;
          const assessmentAverage = calculateAssessmentAverage(submissions);

          const finalGrade = calculateFinalGrade(attendanceRate, assessmentAverage);

          return {
            id: enrollment.id,
            studentId: student.student_id || "N/A",
            name: [student.first_name, student.middle_name, student.last_name]
              .filter(Boolean)
              .join(" ")
              .trim() || "N/A",
            attendanceRate,
            assessmentAverage,
            totalAssessments,
            finalGrade,
            studentDbId,
          };
        });

      const gradingResults = await Promise.all(gradingPromises);
      setGradingData(gradingResults);

    } catch (error) {
      console.error("Error fetching grading data:", error);
      toast.error("An unexpected error occurred while fetching grading data.");
    } finally {
      setLoading(false);
    }
  };

  const exportGrades = () => {
    const csvContent = exportGradesToCSV(gradingData, classInfo);
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grades_${classInfo?.code || 'class'}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Grades exported successfully!");
  };

  const filteredData = gradingData.filter(student => {
    if (gradeFilter === "all") return true;
    return student.finalGrade.letter === gradeFilter;
  });

  if (!isLoaded) {
    return <GradingTableSkeleton />;
  }

  return (
    <section>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Comprehensive Grading System
          </h2>
          {classInfo && (
            <p className="text-muted-foreground">
              {classInfo.subject} ({classInfo.code})
            </p>
          )}
        </div>
        <Button onClick={exportGrades} className="flex items-center gap-2">
          <Download size={16} />
          Export Grades
        </Button>
      </div>

      {/* Analytics Dashboard */}
      <GradeAnalytics gradingData={gradingData} />

      <div className="rounded-lg overflow-hidden border border-t-4 border-t-[#27568b] border-gray-300 shadow-md bg-white">
        <div className="flex justify-between items-center px-4 py-4 bg-gray-50 border-b">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 size-5" />
              <Input
                value={globalFilter ?? ""}
                onChange={(e) => setGlobalFilter(e.target.value)}
                type="text"
                placeholder="Search students..."
                className="pl-10 bg-white border border-gray-300 w-[350px]"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-gray-500" />
              <Select value={gradeFilter} onValueChange={setGradeFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Grade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Grades</SelectItem>
                  <SelectItem value="A">A</SelectItem>
                  <SelectItem value="B">B</SelectItem>
                  <SelectItem value="C">C</SelectItem>
                  <SelectItem value="D">D</SelectItem>
                  <SelectItem value="F">F</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>Total Students: {gradingData.length}</span>
            <span>•</span>
            <span>Average Grade: {gradingData.length > 0 ? 
              (gradingData.reduce((sum, s) => sum + s.finalGrade.numeric, 0) / gradingData.length).toFixed(1) : 0}%
            </span>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#27568b]"></div>
          </div>
        ) : (
          <table className="min-w-full">
            <thead className="bg-[#27568b]">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      className="px-6 py-4 text-sm font-semibold text-white uppercase tracking-tight"
                      key={header.id}
                    >
                      <div
                        {...{
                          className: header.column.getCanSort()
                            ? "cursor-pointer select-none flex items-center"
                            : "",
                          onClick: header.column.getToggleSortingHandler(),
                        }}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        {header.column.getCanSort() && (
                          <ArrowUpDown className="ml-2 text-white" size={14} />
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
                    className="px-6 py-8 text-center text-muted-foreground"
                  >
                    No students found.
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row, index) => (
                  <tr 
                    key={row.id} 
                    className={`border-b border-gray-200 hover:bg-gray-50 transition-colors ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                    }`}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className="px-6 py-4 text-sm text-gray-900"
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

        {!loading && table.getRowModel().rows.length > 0 && (
          <div className="border-t bg-gray-50">
            <Pagination table={table}>Records Per Page</Pagination>
          </div>
        )}
      </div>

      {/* Grade Detail Modal */}
      <GradeDetailModal
        student={selectedStudent}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedStudent(null);
        }}
      />
    </section>
  );
};

const GradingTableSkeleton = () => (
  <div className="space-y-4">
    <div className="flex justify-between items-center">
      <Skeleton className="h-8 w-64 bg-[#f5f5f5]" />
      <Skeleton className="h-10 w-32 bg-[#f5f5f5]" />
    </div>
    <Skeleton className="h-96 w-full bg-white shadow-sm rounded-lg" />
  </div>
);

export default GradingTable;
