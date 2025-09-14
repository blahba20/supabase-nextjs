import React, { useState } from "react";

const ClassDays = ({ setClassDay }) => {
  const [selectedDays, setSelectedDays] = useState([]);
  
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  const handleDayChange = (day, isChecked) => {
    let updatedDays;
    if (isChecked) {
      updatedDays = [...selectedDays, day];
    } else {
      updatedDays = selectedDays.filter(d => d !== day);
    }
    
    setSelectedDays(updatedDays);
    // Pass the array of selected days as a JSON string to parent component
    setClassDay(JSON.stringify(updatedDays));
  };

  return (
    <div>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Class Days
        </label>
        <div className="grid grid-cols-2 gap-2">
          {days.map((day) => (
            <label
              key={day}
              className="flex items-center space-x-2 p-2 bg-[#f5f5f5] border border-gray-300 rounded cursor-pointer hover:bg-gray-100"
            >
              <input
                type="checkbox"
                checked={selectedDays.includes(day)}
                onChange={(e) => handleDayChange(day, e.target.checked)}
                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{day}</span>
            </label>
          ))}
        </div>
        {selectedDays.length > 0 && (
          <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded">
            <span className="text-sm text-blue-700">
              Selected: {selectedDays.join(", ")}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClassDays;
