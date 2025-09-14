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
          <SelectItem value="A">A</SelectItem>
          <SelectItem value="B">B</SelectItem>
          <SelectItem value="C">C</SelectItem>
          <SelectItem value="D">D</SelectItem>
          <SelectItem value="E">E</SelectItem>
        </SelectContent>
      </Select>
    </>
  );
};

export default Block;
