"use client";
import React from "react";
import dynamic from "next/dynamic";
import { useParams } from "next/navigation";

const ActiveStudentTable = dynamic(
  () => import("../_components/ActiveStudentTable"),
  { ssr: false }
);

const StudentNavigation = dynamic(
  () => import("../_components/StudentNavigation"),
  { ssr: false }
);

const ActiveStudentsPage = () => {
  const params = useParams();
  const { subjectId } = params;

  return (
    <div className="p-6">
      <StudentNavigation subjectId={subjectId} />
      <ActiveStudentTable subjectId={subjectId} />
    </div>
  );
};

export default ActiveStudentsPage;