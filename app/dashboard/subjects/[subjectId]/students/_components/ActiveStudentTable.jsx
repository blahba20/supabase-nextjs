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
  ArrowUpNarrowWide,
  Calendar,
  Mail,
  Search,
  User,
  UserRoundCog,
  Users,
} from "lucide-react";
import dynamic from "next/dynamic";
const Pagination = dynamic(() => import("@/app/props/Pagination"));
import { Input } from "@/components/ui/input";
import { supabase } from "@/utils/supabase/client";
import toast from "react-hot-toast";
import { Skeleton } from "@/components/ui/skeleton";

const columnHelper = createColumnHelper();

const columns = [
  columnHelper.accessor("id", {
    id: "rowNum",
    cell: ({ row }) => row.index + 1,
    header: () => <span className="text-white">No.</span>,
  }),

  columnHelper.accessor("studentId", {
    id: "studentId",
    cell: (info) => info.getValue(),
    header: () => (
      <span className="flex items-center gap-2">
        <Users size={16} className="text-white" /> Student ID
      </span>
    ),
  }),

  columnHelper.accessor("name", {
    id: "name",
    cell: (info) => info.getValue(),
    header: () => (
      <span className="flex items-center gap-2">
        <User size={16} className="text-white" /> Name
      </span>
    ),
  }),

  columnHelper.accessor("email", {
    id: "email",
    cell: (info) => (
      <span className="italic text-[#0000EE]">{info.getValue()}</span>
    ),
    header: () => (
      <span className="flex items-center gap-2">
        <Mail size={16} className="text-white" /> Email
      </span>
    ),
  }),

  columnHelper.accessor("yearlevel", {
    id: "yearlevel",
    cell: (info) => info.getValue(),
    header: () => (
      <span className="flex items-center gap-2">
        <ArrowUpNarrowWide size={16} className="text-white" /> Year Level
      </span>
    ),
  }),

  columnHelper.accessor("block", {
    id: "block",
    cell: (info) => info.getValue(),
    header: () => (
      <span className="flex items-center gap-2">
        <UserRoundCog size={16} className="text-white" /> Block
      </span>
    ),
  }),

  columnHelper.accessor("enrollment_date", {
    id: "enrollment_date",
    cell: (info) => {
      const date = new Date(info.getValue());
      return date.toLocaleDateString('en-US', {
        month: '2-digit',
        day: '2-digit',
        year: 'numeric'
      });
    },
    header: () => (
      <span className="flex items-center gap-2">
        <Calendar size={16} className="text-white" /> Enrollment Date
      </span>
    ),
  }),

  columnHelper.accessor("status", {
    id: "status",
    cell: (info) => {
      const status = info.getValue();
      let bgColor = "bg-gray-200 text-gray-800";
      
      if (status === "active") {
        bgColor = "bg-green-100 text-green-800";
      } else if (status === "dropped") {
        bgColor = "bg-red-100 text-red-800";
      } else if (status === "completed") {
        bgColor = "bg-blue-100 text-blue-800";
      }
      
      return (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${bgColor}`}>
          {status}
        </span>
      );
    },
    header: () => (
      <span className="flex items-center gap-2">
        <User size={16} className="text-white" /> Status
      </span>
    ),
  }),
];

const ActiveStudentTable = ({ subjectId }) => {
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState([]);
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
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // tanstack/react-table function
  const table = useReactTable({
    data: students,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    initialState: {
      pagination: {
        pageSize: 5,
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
      fetchActiveStudents();
    }
  }, [user]);

  // Fetching Active Students from enrollments
  const fetchActiveStudents = async () => {
    setLoading(true);
    try {
      // Convert subjectId to integer if it is a string
      const classId = typeof subjectId === "string" ? parseInt(subjectId) : subjectId;
      console.log("Fetching active students for class ID:", classId);
      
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
          user_id, 
          student_id, 
          status, 
          enrollment_date, 
          students!enrollments_student_id_fkey ( 
            id, 
            student_id, 
            first_name, 
            middle_name, 
            last_name, 
            email, 
            year_level, 
            block 
          ) 
        `)
        .eq("class_id", classId)
        .eq("status", "active")
        .order("enrollment_date", { ascending: false });
      
      if (enrollmentError) {
        console.error("Error fetching active enrollments:", enrollmentError);
        toast.error("Error fetching active enrollments.", {
          duration: 3000,
        });
        setLoading(false);
        return;
      }
      
      console.log("Fetched enrollments:", enrollments);
      
      // Transform results into the table's required structure
      const transformedData = enrollments
        .filter(e => e.students)
        .map((e, index) => ({
          id: index + 1,
          studentId: e.students.student_id || "N/A",
          name: [e.students.first_name, e.students.middle_name, e.students.last_name]
            .filter(Boolean)
            .join(" ")
            .trim() || "N/A",
          email: e.students.email || "N/A",
          yearlevel: e.students.year_level || "N/A",
          block: e.students.block || "N/A",
          enrollment_date: e.enrollment_date,
          status: e.status
        }));
      
      console.log("Transformed data:", transformedData);
      setStudents(transformedData);
    } catch (error) {
      console.error("Error in fetchActiveStudents:", error);
      toast.error("An unexpected error occurred while fetching active students.", {
        duration: 3000,
      });
    } finally {
      setLoading(false);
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
      <h2 className="text-[1.8rem] font-semibold tracking-tighter mb-4">
        Active Enrolled Students
      </h2>
      <div className="w-full">
        <div className="rounded-lg overflow-hidden border border-t-5 border-t-[#27568b] border-gray-300 shadow-md bg-white">
          <div className="flex justify-between items-center px-4 py-3.5">
            <div className="flex items-center gap-1.5">
              {/* Filter Students */}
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
              {/* End of Filter Students */}
            </div>
          </div>

          {/* Table Data */}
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
                        className="px-6 py-3 text-[14px] font-semibold text-white uppercase tracking-tight"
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
                      No active enrolled students found.
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <tr key={row.id} className="border border-gray-300 bg-white">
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
          {/* End of Table Data */}

          {/* Table Pagination */}
          {!loading && table.getRowModel().rows.length > 0 && (
            <Pagination table={table}>Record Per Page</Pagination>
          )}
          {/* End of Pagination */}
        </div>
      </div>
    </section>
  );
};

export default ActiveStudentTable;