import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Block = ({ setBlock }) => {
  return (
    <>
      <Select onValueChange={setBlock}>
        <SelectTrigger className="w-full bg-[#f5f5f5] border border-gray-300 cursor-pointer rounded-md">
          <SelectValue placeholder="Select Block" />
        </SelectTrigger>
        <SelectContent className="bg-white shadow-sm border border-gray-300">
          <SelectItem value="BSIT - A">BSIT - A</SelectItem>
          <SelectItem value="BSIT - B">BSIT - B</SelectItem>
          <SelectItem value="BSIT - C">BSIT - C</SelectItem>
          <SelectItem value="BSIT - D">BSIT - D</SelectItem>
          <SelectItem value="BSIT - E">BSIT - E</SelectItem>
        </SelectContent>
      </Select>
    </>
  );
};

export default Block;
