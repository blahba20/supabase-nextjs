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
  FileDown,
  FileUp,
  Mail,
  Search,
  User,
  UserRoundCog,
  Users,
} from "lucide-react";
import dynamic from "next/dynamic";
const Pagination = dynamic(() => import("@/app/props/Pagination"));
import * as XLSX from "xlsx";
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
];

const StudentTable = ({ subjectId }) => {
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
  const [sheetData, setSheetData] = useState([]);
  const [fetchStudent, setFetchStudent] = useState([]);

  // tanstack/react-table function
  const table = useReactTable({
    data: fetchStudent,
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
    if (fetchStudent.length > 0) {
      setSheetData(fetchStudent);
    }
  }, [fetchStudent]);

  useEffect(() => {
    if (user?.id) {
      fetchAllStudent();
    }
  }, [user]);

  // Exporting Data on Table into Excel Format
  const handleExportExcel = (e) => {
    e.preventDefault();

    if (!sheetData || sheetData.length === 0) {
      toast.error("No data available to export.", {
        duration: 3000,
      });
      return;
    }

    // Only keep selected fields
    const cleanedData = sheetData.map(
      ({ id, createdAt, instructorId, class_id, ...rest }) => rest
    );

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(cleanedData);

    XLSX.utils.book_append_sheet(wb, ws, "Student Lists Sheets");
    XLSX.writeFile(wb, "StudentLists.xlsx");
  };

  // Fetching All Added Student
  const fetchAllStudent = async () => {
    try {
      const { data, error } = await supabase
        .from("c_students")
        .select("*")
        .eq("instructorId", user.id)
        .eq("class_id", subjectId);

      if (error) {
        toast.error("Error fetching students.", {
          duration: 3000,
        });
      } else {
        setFetchStudent(data);
      }
    } catch (error) {
      toast.error("An unexpected error occurred.", {
        duration: 3000,
      });
    }
  };

  // Importing Data on Excel into Table
  const handleImportExcel = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: "array" });
          
          if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
            toast.error("Excel file contains no sheets.", { duration: 3000 });
            return;
          }
          
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          const json = XLSX.utils.sheet_to_json(sheet);

          if (!json || json.length === 0) {
            toast.error("Excel file is empty or contains no valid data.", { duration: 3000 });
            return;
          }

          // Validate required columns
          const requiredColumns = ['studentId', 'name', 'email', 'yearlevel', 'block'];
          const firstRow = json[0];
          const missingColumns = requiredColumns.filter(col => !(col in firstRow));
          
          if (missingColumns.length > 0) {
            toast.error(
              `Missing required columns: ${missingColumns.join(', ')}. Please ensure your Excel file contains: ${requiredColumns.join(', ')}.`,
              { duration: 5000 }
            );
            return;
          }

          // Validate data integrity
          const invalidRows = [];
          const validStudents = json.filter((student, index) => {
            const isValid = student.studentId && student.name && student.email;
            if (!isValid) {
              invalidRows.push(index + 2); // +2 because Excel rows start at 1 and we have header
            }
            return isValid;
          });

          if (invalidRows.length > 0) {
            toast.error(
              `Invalid data found in rows: ${invalidRows.join(', ')}. Please ensure studentId, name, and email are not empty.`,
              { duration: 5000 }
            );
            return;
          }

          const studentsWithInstructor = validStudents.map((student) => ({
            ...student,
            instructorId: user.id,
            class_id: subjectId,
          }));

          const studentIds = studentsWithInstructor.map((s) => s.studentId);

          // Check for existing studentIds in c_students table
          const { data: existingStudents, error: fetchError } = await supabase
            .from("c_students")
            .select("studentId")
            .in("studentId", studentIds)
            .eq("instructorId", user.id)
            .eq("class_id", subjectId);

          if (fetchError) {
            toast.error("Error checking existing students.", { duration: 3000 });
            return;
          }

          const existingIds = new Set(
            (existingStudents || []).map((s) => s.studentId)
          );

          const newStudents = studentsWithInstructor.filter(
            (s) => !existingIds.has(s.studentId)
          );

          if (newStudents.length > 0) {
            const { error: insertError } = await supabase
              .from("c_students")
              .insert(newStudents);

            if (insertError) {
              toast.error("Failed to import some students.", { duration: 3000 });
              return;
            }

            toast.success(
              `Successfully imported ${newStudents.length} student(s).`,
              { duration: 3000 }
            );
          }

          if (existingIds.size > 0) {
            toast.error(
              `${existingIds.size} student ID(s) already exist: ${Array.from(
                existingIds
              ).join(", ")}`,
              { duration: 5000 }
            );
          }

          if (newStudents.length === 0 && existingIds.size === 0) {
            toast.error("No valid students found to import.", { duration: 3000 });
          }

          fetchAllStudent();
        } catch (parseError) {
          toast.error("Error parsing Excel file. Please ensure it's a valid Excel format.", { duration: 3000 });
        }
      };

      reader.onerror = () => {
        toast.error("Error reading file. Please try again.", { duration: 3000 });
      };

      reader.readAsArrayBuffer(file);
    } catch (err) {
      toast.error("Invalid file or format. Please select a valid Excel file.", { duration: 3000 });
    }
    
    // Reset file input
    e.target.value = '';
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
        Students
      </h2>
      <div className="w-full">
        <div className="rounded-lg overflow-hidden border border-t-5 border-t-[#27568b] border-gray-300 shadow-md bg-white">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-4 py-3.5 gap-3">
            <div className="flex items-center gap-1.5 w-full sm:w-auto">
              {/* Filter Students */}
              <div className="relative w-full sm:w-auto">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 size-5" />
                <Input
                  value={globalFilter ?? ""}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  type="text"
                  placeholder="Search Student Info..."
                  className="pl-10 bg-[#f5f5f5] border border-gray-300 w-full sm:w-[400px]"
                />
              </div>
              {/* End of Filter Students */}
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              {/* Export Data */}
              {sheetData && (
                <button
                  onClick={handleExportExcel}
                  className="inline-flex items-center justify-center gap-2 text-sm px-6 py-[9px] rounded-md text-white font-semibold transition-colors duration-300 shadow-sm cursor-pointer bg-[#27568b] hover:bg-[#1e3f66]"
                >
                  <FileUp size={20} /> Export Students
                </button>
              )}
              {/* End of Export Data */}

              {/* Import Data */}
              <label className="inline-flex items-center justify-center gap-2 px-6 py-[9px] rounded-md text-white font-semibold transition-colors duration-300 shadow-sm text-sm cursor-pointer bg-[#00bd66] hover:bg-[#0a7143]">
                <input
                  type="file"
                  accept=".xlsx, .xls"
                  onChange={handleImportExcel}
                  className="hidden"
                />
                <FileDown size={20} /> Import Students
              </label>
              {/* End of Import Data */}
            </div>
          </div>

          {/* Table Data */}
          <div className="overflow-x-auto">
            <table className="w-full table-fixed">
              <thead className="bg-[#27568b] border border-[#dedede]/60">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header, index) => (
                      <th
                        className={`px-3 py-3 text-[14px] font-semibold text-white uppercase tracking-tight ${
                          index === 0 ? 'w-16' : // No. column
                          index === 1 ? 'w-24' : // Student ID column
                          index === 2 ? 'w-40' : // Name column
                          index === 3 ? 'w-48' : // Email column
                          index === 4 ? 'w-20' : // Year Level column
                          'w-20' // Block column
                        }`}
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
                      className="px-3 py-6 text-center text-sm text-muted-foreground"
                    >
                      No data available.
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <tr key={row.id} className="border border-gray-300 bg-white">
                      {row.getVisibleCells().map((cell, index) => (
                        <td
                          key={cell.id}
                          className={`px-3 py-4 text-sm text-muted-foreground tracking-wide truncate ${
                            index === 0 ? 'w-16' : // No. column
                            index === 1 ? 'w-24' : // Student ID column
                            index === 2 ? 'w-40' : // Name column
                            index === 3 ? 'w-48' : // Email column
                            index === 4 ? 'w-20' : // Year Level column
                            'w-20' // Block column
                          }`}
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
          {/* End of Table Data */}

          {/* Table Pagination */}
          <Pagination table={table}>Record Per Page</Pagination>
          {/* End of Pagination */}
        </div>
      </div>
    </section>
  );
};

export default StudentTable;
