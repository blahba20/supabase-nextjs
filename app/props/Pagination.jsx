import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

const Pagination = ({ children, table }) => {
  return (
    <div className="flex justify-between items-center text-sm px-4 py-2.5">
      <div className="flex items-center">
        <span className="mr-2 tracking tracking-wide font-medium">
          {children}
        </span>

        <Select
          value={String(table.getState().pagination.pageSize)}
          onValueChange={(value) => {
            table.setPageSize(Number(value));
          }}
        >
          <SelectTrigger className="cursor-pointer bg-[#f5f5f5] shadow-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="shadow-sm border border-gray-300">
            {[5, 10, 20, 30].map((pageSize) => (
              <SelectItem key={pageSize} value={String(pageSize)}>
                {pageSize}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center space-x-2">
        <button
          className="p-2 rounded-md bg-[#f5f5f5] shadow-sm border border-gray-300 disabled:opacity-50 cursor-pointer"
          onClick={() => table.setPageIndex(0)}
          disabled={!table.getCanPreviousPage()}
        >
          <ChevronsLeft size={20} />
        </button>

        <button
          className="p-2 rounded-md bg-[#f5f5f5] shadow-sm border border-gray-300  disabled:opacity-50 cursor-pointer"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          <ChevronLeft size={20} />
        </button>

        <span className="flex items-center">
          <Input
            min={1}
            max={table.getPageCount()}
            type="number"
            value={table.getState().pagination.pageIndex + 1}
            onChange={(e) => {
              const page = e.target.value ? Number(e.target.value) - 1 : 0;
              table.setPageIndex(page);
            }}
            className="w-10 rounded-md bg-[#f5f5f5] border border-gray-300 text-center p-2 disabled:opacity-50"
          />
          <span className="ml-1 font-medium tracking-wide">
            of {table.getPageCount()}
          </span>
        </span>

        <button
          className="p-2 rounded-md bg-[#f5f5f5] shadow-sm border border-gray-300  disabled:opacity-50 cursor-pointer"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          <ChevronRight size={20} />
        </button>

        <button
          className="p-2 rounded-md bg-[#f5f5f5] shadow-sm border border-gray-300  disabled:opacity-50 cursor-pointer"
          onClick={() => table.setPageIndex(table.getPageCount() - 1)}
          disabled={!table.getCanNextPage()}
        >
          <ChevronsRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
