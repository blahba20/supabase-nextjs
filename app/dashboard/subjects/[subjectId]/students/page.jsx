"use client";
"useCache";
import React, { use } from "react";
import dynamic from "next/dynamic";
const StudentTable = dynamic(() => import("./_components/StudentTable"));
const StudentNavigation = dynamic(() => import("./_components/StudentNavigation"));

const Students = ({ params }) => {
  const { subjectId } = use(params);

  return (
    <div className="p-6">
      <StudentNavigation subjectId={subjectId} />
      <StudentTable subjectId={subjectId} />
    </div>
  );
};

export default Students;
