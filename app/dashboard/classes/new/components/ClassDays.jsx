import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ClassDays = ({ setClassDay }) => {
  return (
    <>
      <div>
        <div>
          <Select onValueChange={setClassDay}>
            <SelectTrigger className="w-full bg-[#f5f5f5] border border-gray-300 cursor-pointer">
              <SelectValue placeholder="Select Class Day" />
            </SelectTrigger>
            <SelectContent className="bg-white shadow-sm border border-gray-300">
              <SelectItem value="Monday">Monday</SelectItem>
              <SelectItem value="Tuesday">Tuesday</SelectItem>
              <SelectItem value="Wednesday">Wednesday</SelectItem>
              <SelectItem value="Thursday">Thursday</SelectItem>
              <SelectItem value="Friday">Friday</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </>
  );
};

export default ClassDays;
