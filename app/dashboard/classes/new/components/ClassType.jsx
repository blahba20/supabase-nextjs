import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ClassType = ({ setClassType, setYearLevel }) => {
  return (
    <>
      <div className="flex items-center gap-4">
        <Select onValueChange={setClassType}>
          <SelectTrigger className="w-full bg-[#f5f5f5] border border-gray-300 cursor-pointer">
            <SelectValue placeholder="Select Class Type" />
          </SelectTrigger>
          <SelectContent className="bg-white border border-gray-300 shadow-sm">
            <SelectItem value="Lecture">Lecture</SelectItem>
            <SelectItem value="Lecture and Lab">Lecture and Laboratory</SelectItem>
          </SelectContent>
        </Select>
        <div className="h-8 w-1 bg-[#dedede]"></div>
        <Select onValueChange={setYearLevel}>
          <SelectTrigger className="w-full bg-[#f5f5f5] border border-gray-300 cursor-pointer">
            <SelectValue placeholder="Select Year Level" />
          </SelectTrigger>
          <SelectContent className="bg-white border border-gray-300 shadow-sm">
            <SelectItem value="First Year">First Year</SelectItem>
            <SelectItem value="Second Year">Second Year</SelectItem>
            <SelectItem value="Third Year">Third Year</SelectItem>
            <SelectItem value="Fourth Year">Fourth Year</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
};

export default ClassType;
