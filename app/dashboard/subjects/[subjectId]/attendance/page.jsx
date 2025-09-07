"use client";
"useCache";
import React, { use } from "react";
import dynamic from "next/dynamic";
const AttendanceTable = dynamic(() => import("./_components/AttendanceTable"));

const Attendance = ({ params }) => {
  const { subjectId } = use(params);

  return (
    <>
      <AttendanceTable subjectId={subjectId} />
    </>
  );
};

export default Attendance;
