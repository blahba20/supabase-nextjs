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
  Search,
  Users,
  User,
  Percent,
  Timer,
  CalendarDays,
  ArrowUpDown,
  BookA,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { supabase } from "@/utils/supabase/client";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const Pagination = dynamic(() => import("@/app/props/Pagination"));

const columnHelper = createColumnHelper();

const columns = [
  columnHelper.accessor("rank", {
    cell: (info) => {
      const rank = info.getValue();
      let badgeColor = "bg-gray-500";
      let icon = "🏅";
      
      if (rank === 1) {
        badgeColor = "bg-yellow-500";
        icon = "🥇";
      } else if (rank === 2) {
        badgeColor = "bg-gray-400";
        icon = "🥈";
      } else if (rank === 3) {
        badgeColor = "bg-orange-600";
        icon = "🥉";
      }
      
      return (
        <div className="flex items-center gap-2">
          <span className={`w-8 h-8 rounded-full ${badgeColor} text-white text-sm font-bold flex items-center justify-center`}>
            {rank <= 3 ? icon : rank}
          </span>
        </div>
      );
    },
    header: () => (
      <span className="flex items-center gap-2">
        <Users size={16} className="text-white" /> Rank
      </span>
    ),
  }),
  columnHelper.accessor("studentId", {
    cell: (info) => info.getValue(),
    header: () => (
      <span className="flex items-center gap-2">
        <Users size={16} className="text-white" /> Student ID
      </span>
    ),
  }),
  columnHelper.accessor("name", {
    cell: (info) => info.getValue(),
    header: () => (
      <span className="flex items-center gap-2">
        <User size={16} className="text-white" /> Name
      </span>
    ),
  }),
  columnHelper.accessor("score", {
    cell: (info) => info.getValue(),
    header: () => (
      <span className="flex items-center gap-2">
        <BookA size={16} className="text-white" /> Score
      </span>
    ),
  }),
  columnHelper.accessor("percentage", {
    cell: (info) => info.getValue(),
    header: () => (
      <span className="flex items-center gap-2">
        <Percent size={16} className="text-white" /> Percentage
      </span>
    ),
  }),
  columnHelper.accessor("timeTaken", {
    cell: (info) => info.getValue(),
    header: () => (
      <span className="flex items-center gap-2">
        <Timer size={16} className="text-white" /> Time Taken
      </span>
    ),
  }),
  columnHelper.accessor("dateTaken", {
    cell: (info) => info.getValue(),
    header: () => (
      <span className="flex items-center gap-2">
        <CalendarDays size={16} className="text-white" /> Date Taken
      </span>
    ),
  }),
];

const LeaderboardTable = ({ subjectId }) => {
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [data, setData] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState("");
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

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    initialState: { pagination: { pageSize: 5 } },
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  useEffect(() => {
    if (user?.id) {
      fetchAssessments();
    }
  }, [user, subjectId]);

  useEffect(() => {
    if (selectedAssessment) {
      fetchLeaderboardData(selectedAssessment);
    }
  }, [selectedAssessment]);

  const fetchAssessments = async () => {
    try {
      const { data: allAssessments, error } = await supabase
        .from("assessment")
        .select("id, title, total_points, course_components, is_published")
        .eq("classId", subjectId)
        .eq("instructorId", user.id)
        .eq("is_published", true)
        .order("createdAt", { ascending: false });

      if (error) {
        console.error("Error fetching assessments:", error.message);
        return;
      }

      setAssessments(allAssessments || []);
      if (allAssessments && allAssessments.length > 0) {
        setSelectedAssessment(allAssessments[0].id);
      }
    } catch (error) {
      console.error("Error in fetchAssessments:", error);
    }
  };

  const fetchLeaderboardData = async (assessmentId) => {
    try {
      // Fetch assessment submissions with student details
      const { data: submissions, error: submissionError } = await supabase
        .from("assessment_submission")
        .select(`
          id,
          score,
          time_taken,
          submittedAt,
          studentId,
          student_id,
          students!fk_submission_student (
            student_id,
            first_name,
            middle_name,
            last_name
          )
        `)
        .eq("assessmentId", assessmentId)
        .order("score", { ascending: false });

      if (submissionError) {
        console.error("Error fetching submissions:", submissionError.message);
        return;
      }

      // Get assessment details for total points
      const { data: assessmentData, error: assessmentError } = await supabase
        .from("assessment")
        .select("total_points")
        .eq("id", assessmentId)
        .single();

      if (assessmentError) {
        console.error("Error fetching assessment:", assessmentError.message);
        return;
      }

      // Format data with rankings
      const formatted = submissions
        .filter(submission => submission.students)
        .map((submission, index) => {
          const percentage = (submission.score / assessmentData.total_points) * 100;
          const studentName = [
            submission.students.first_name,
            submission.students.middle_name,
            submission.students.last_name
          ].filter(Boolean).join(" ").trim();

          return {
            rank: index + 1,
            studentId: submission.students.student_id || "N/A",
            name: studentName || "Unknown",
            score: `${submission.score}/${assessmentData.total_points}`,
            percentage: Math.round(percentage) + "%",
            timeTaken: submission.time_taken || "N/A",
            dateTaken: submission.submittedAt
              ? new Date(submission.submittedAt).toLocaleDateString()
              : "N/A",
          };
        });

      setData(formatted);
    } catch (error) {
      console.error("Error in fetchLeaderboardData:", error);
      setData([]);
    }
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
          <Skeleton className="h-64 w-full bg-white shadow-sm rounded-lg">
            <div className="flex justify-between items-center p-4">
              <Skeleton className="h-10 w-96 bg-[#f5f5f5] rounded-md"></Skeleton>
              <Skeleton className="h-10 w-52 bg-[#f5f5f5] rounded-md"></Skeleton>
            </div>
          </Skeleton>
        </div>
      </div>
    );
  }

  return (
    <section>
      <h2 className="text-[1.8rem] font-semibold tracking-tighter mb-4">
        Leaderboard
      </h2>
      <div className="w-full">
        <div className="rounded-lg overflow-hidden border border-t-5 border-t-[#27568b] border-gray-300 shadow-md bg-white">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-4 py-3.5 gap-3">
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 size-5" />
              <Input
                value={globalFilter ?? ""}
                onChange={(e) => setGlobalFilter(e.target.value)}
                placeholder="Search Student Info..."
                className="pl-10 bg-[#f5f5f5] border border-gray-300 w-full sm:w-[400px] rounded-md"
              />
            </div>
            <div className="w-full sm:w-auto">
              <select
                value={selectedAssessment}
                onChange={(e) => setSelectedAssessment(e.target.value)}
                className="px-6 py-2 border border-gray-300 shadow-sm text-center bg-[#f5f5f5] font-semibold rounded-md text-muted-foreground w-full sm:w-auto"
              >
                <option value="">Select Assessment</option>
                {assessments.map((assessment) => (
                  <option key={assessment.id} value={assessment.id}>
                    {assessment.title} - {assessment.course_components}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full table-fixed">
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
                        <ArrowUpDown className="ml-2 text-white" size={14} />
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
                    No submissions found for the selected assessment.
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="border border-gray-30 bg-white">
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className="px-6 py-4 text-sm text-muted-foreground"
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
          </div>

          <Pagination table={table}>Record Per Page</Pagination>
        </div>
      </div>
    </section>
  );
};

export default LeaderboardTable;
