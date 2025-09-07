import React from "react";
import { CalendarIcon } from "lucide-react";

const PublishDate = ({ setPublishDate, setPublishTime }) => {
  const handleDateChange = (e) => {
    setPublishDate(e.target.value);
  };

  return (
    <>
      <div className="mt-4">
        <div className="flex items-center gap-4">
          <div className="grid w-full items-center gap-3">
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
              <input
                type="date"
                onChange={handleDateChange}
                className="w-full bg-[#f5f5f5] border border-gray-300 rounded-md p-2 pl-10 cursor-pointer"
                placeholder="Select publish date"
              />
            </div>
          </div>
          <div className="h-8 w-1 bg-[#dedede]"></div>
          <div className="grid w-full items-center gap-3">
            <input
              className="bg-[#f5f5f5] border border-gray-300 p-1.5 rounded-lg"
              type="time"
              id="publish_time"
              name="publish_time"
              onChange={(e) => setPublishTime(e.target.value)}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default PublishDate;
