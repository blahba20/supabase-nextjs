import React from "react";
import { Input } from "@/components/ui/input";
import { BookOpenText } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import Block from "./Block";
import ClassType from "./ClassType";
import ClassTime from "./ClassTime";
import ClassDays from "./ClassDays";

const ClassInformation = ({
  handleOnChange,
  setBlock,
  setClassType,
  setYearLevel,
  handleTimeZone,
  setClassDay,
}) => {
  return (
    <div>
      <div className="px-8 py-6 rounded-lg bg-white border border-gray-300 shadow-md">
        <div className="py-3 px-4 bg-[#27568b] shadow-md rounded-md mb-6 relative overflow-hidden">
          <div className="absolute w-full bg-zinc-800/40 top-0 h-2 blur-md left-0 z-0"></div>
          <div className="absolute w-full bg-zinc-800/40 bottom-0 h-2 blur-md left-0 z-0"></div>
          <div className="inline-flex items-center gap-2 text-white text-shadow-lg">
            <BookOpenText className="size-5" />
            <h2 className="text-xl font-bold tracking-tighter">
              Class Information
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subject and Code
          </label>
          <Input
            className="bg-[#f5f5f5] border border-gray-300"
            type="text"
            id="subject"
            name="subject"
            placeholder="Ex. Mobile Development"
            onChange={handleOnChange}
          />
          <div className="h-8 w-1 bg-[#dedede]"></div>
          <Input
            className="bg-[#f5f5f5] border border-gray-300"
            type="text"
            id="code"
            name="code"
            placeholder="Ex. Elec 1"
            onChange={handleOnChange}
          />
        </div>
        <Separator className="mt-5 mb-4" />
        <div className="flex items-center gap-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Room and Block
          </label>
          <Input
            className="bg-[#f5f5f5] border border-gray-300"
            type="text"
            id="room"
            name="room"
            placeholder="Ex. Room 4"
            onChange={handleOnChange}
          />
          <div className="h-8 w-1 bg-[#dedede]"></div>
          <Block setBlock={setBlock} />
        </div>
        <Separator className="mt-5 mb-4" />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Class Type and Year Level
          </label>
          <ClassType setClassType={setClassType} setYearLevel={setYearLevel} />
        </div>
        <Separator className="mt-5 mb-4" />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Class Time
          </label>
          <ClassTime handleTimeZone={handleTimeZone} />
        </div>
        <Separator className="mt-5 mb-4" />
        <div>
          <ClassDays setClassDay={setClassDay} />
        </div>
      </div>
    </div>
  );
};

export default ClassInformation;
