"use client";
"useCache";
import React, { use } from "react";
import dynamic from "next/dynamic";
const AssessmentOverview = dynamic(() => import("./_components/AssessmentOverview"));

const Assessment = ({ params }) => {
  const { subjectId } = use(params);

  return (
    <>
      <AssessmentOverview subjectId={subjectId} />
    </>
  );
};

export default Assessment;
