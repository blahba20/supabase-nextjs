import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Cog } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const FormativeAssessment = ({
  setExamType,
  setAssessmentType,
  setSemester,
  minutes,
  setMinutes,
  hours,
  setHours,
}) => {
  return (
    <>
      <div className="mt-4">
        <div className="flex items-end gap-4 mb-4">
          <Select onValueChange={setSemester}>
            <SelectTrigger className="w-full bg-[#f5f5f5] border border-gray-300 cursor-pointer">
              <SelectValue placeholder="Select Semester Type" />
            </SelectTrigger>
            <SelectContent className="bg-white border shadow-sm border-gray-300">
              <SelectItem value="First Semester">First Semester</SelectItem>
              <SelectItem value="Second Semester">Second Semester</SelectItem>
            </SelectContent>
          </Select>
           <div className="h-8 w-1 bg-[#dedede]"></div>
          <Select onValueChange={setExamType}>
            <SelectTrigger className="w-full bg-[#f5f5f5] border border-gray-300 cursor-pointer">
              <SelectValue placeholder="Select Exam Type" />
            </SelectTrigger>
            <SelectContent className="bg-white shadoww-sm border border-gray-300">
              <SelectItem value="Midterm">Midterm</SelectItem>
              <SelectItem value="Final">Final</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Select onValueChange={setAssessmentType}>
          <SelectTrigger className="w-full bg-[#f5f5f5] border border-gray-300 cursor-pointer">
            <SelectValue placeholder="Select Course Components" />
          </SelectTrigger>
          <SelectContent className="bg-white border border-gray-300 shadow-sm space-y-1">
            {/* Chapters Group */}
            <div className="px-2 py-1 text-xs uppercase font-bold text-muted-foreground">
              Chapters
            </div>
            <SelectItem value="Chapter 1">Chapter 1</SelectItem>
            <SelectItem value="Chapter 2">Chapter 2</SelectItem>
            <SelectItem value="Chapter 3">Chapter 3</SelectItem>
            <SelectItem value="Chapter 4">Chapter 4</SelectItem>
            <SelectItem value="Chapter 5">Chapter 5</SelectItem>
            <SelectItem value="Chapter 6">Chapter 6</SelectItem>
            <SelectItem value="Chapter 7">Chapter 7</SelectItem>
            <SelectItem value="Chapter 8">Chapter 8</SelectItem>
            <SelectItem value="Chapter 9">Chapter 9</SelectItem>
            <Separator className="my-1.5" />
            {/* Activities Group */}
            <div className="px-2 py-1 text-xs uppercase font-bold text-muted-foreground">
              Activities
            </div>
            <SelectItem value="Activity 1">Activity 1</SelectItem>
            <SelectItem value="Activity 2">Activity 2</SelectItem>
            <SelectItem value="Activity 3">Activity 3</SelectItem>
            <SelectItem value="Activity 4">Activity 4</SelectItem>
            <SelectItem value="Activity 5">Activity 5</SelectItem>
            <Separator className="my-1.5" />
            {/* Others */}
            <div className="px-2 py-1 text-xs uppercase font-bold text-muted-foreground">
              Others
            </div>
            <SelectItem value="Assignment">Assignment</SelectItem>
            <SelectItem value="Exam">Exam</SelectItem>
          </SelectContent>
        </Select>
        {/* Set TImer */}
        <div>
          <div className="py-2 w-full bg-[#e6eef8] uppercase tracking-tight text-[#27568b] font-bold text-lg rounded-md text-center my-4">
            Schedule
          </div>
          <div className="flex items-end gap-4">
            {/* Hours Select */}
            <div className="flex flex-col w-full">
              <Select
                value={hours !== null ? String(hours) : ""}
                onValueChange={setHours}
              >
                <SelectTrigger className="w-full bg-[#f5f5f5] border border-gray-300 cursor-pointer">
                  <SelectValue placeholder="Select Hours" />
                </SelectTrigger>
                <SelectContent className="bg-white border border-gray-300">
                  {Array.from({ length: 6 }, (_, i) => (
                    <SelectItem key={i} value={String(i)}>
                      {i} {i === 1 ? "hour" : "hours"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
             <div className="h-8 w-1 bg-[#dedede]"></div>
            {/* Minutes Select */}
            <div className="flex flex-col w-full">
              <Select
                value={minutes !== null ? String(minutes) : ""}
                onValueChange={setMinutes}
              >
                <SelectTrigger className="w-full bg-[#f5f5f5] border border-gray-300 cursor-pointer">
                  <SelectValue placeholder="Select Minutes" />
                </SelectTrigger>
                <SelectContent className="bg-white border border-gray-300 shadow-sm">
                  {[0, 5, 10, 15, 20, 30, 45, 50].map((m) => (
                    <SelectItem key={m} value={String(m)}>
                      {m} {m === 1 ? "minute" : "minutes"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default FormativeAssessment;
