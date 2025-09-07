import React from "react";

const TotalPoints = ({ questions, minutes, hours }) => {
  const totalItems = questions.length;
  const totalPoints = questions.reduce(
    (sum, q) => sum + (Number(q.points) || 0),
    0
  );

  if (totalItems === 0) return null;

  return (
    <div className="px-4 py-2.5 flex items-center justify-between tracking-tight text-[#27568b] rounded-lg bg-[#e6eef8] mt-4">
      <h2 className="font-semibold text-xl tracking-tighter">
        Total ({totalItems} Item{totalItems > 1 ? "s" : ""}): {totalPoints}{" "}
        Point{totalPoints > 1 ? "s" : ""}
      </h2>
      <h2 className="font-semibold text-xl tracking-tighter">
        Ends in: {hours || 0}h {minutes || 0}m
      </h2>
    </div>
  );
};

export default TotalPoints;
