import React from "react";

const ScheduleDetails = ({ handleTimeZone }) => {
  return (
    <>
      <div>
        <div className="py-2 w-full bg-[#e6eef8] flex justify-center gap-[29rem] uppercase tracking-tight text-[#27568b] font-bold text-lg rounded-md text-center my-4">
          <span>Start Time</span>
          <span>End Time</span>
        </div>
        <div className="flex items-center gap-4">
          <input
            className="p-1.5 rounded-md bg-[#f5f5f5] border border-gray-300 w-full"
            type="time"
            id="startClass"
            name="startClass"
            onChange={handleTimeZone}
          />
          <div className="h-8 w-1 bg-[#dedede]"></div>
          <input
            className="p-1.5 rounded-md bg-[#f5f5f5] border border-gray-300 w-full"
            type="time"
            id="endClass"
            name="endClass"
            onChange={handleTimeZone}
          />
        </div>
      </div>
    </>
  );
};

export default ScheduleDetails;
