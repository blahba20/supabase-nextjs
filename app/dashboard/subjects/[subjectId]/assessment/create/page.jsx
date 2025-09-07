import React, { use } from "react";
import dynamic from "next/dynamic";
const AssessmentTemplate = dynamic(() =>
  import("./_components/CreateAssessment")
);

const AssessmentCreation = ({ params }) => {
    const { subjectId } = use(params);

  return (
    <>
      <AssessmentTemplate subjectId={subjectId} />
    </>
  )
}

export default AssessmentCreation
