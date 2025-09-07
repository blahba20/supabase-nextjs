"use client";
"useCache";

import React, { use, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { supabase } from "@/utils/supabase/client";

const AssessmentPublished = dynamic(() =>
  import("./_components/AssessmentPublished")
);
const AssessmentEditable = dynamic(() =>
  import("./_components/AssessmentEditable")
);

const Preview = ({ params }) => {
  const { assessmentId } = use(params);
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssessment = async () => {
      const { data, error } = await supabase
        .from("assessment")
        .select("id, is_published")
        .eq("id", assessmentId)
        .single();

      if (error) {
        console.error("Error fetching assessment:", error);
      } else {
        setAssessment(data);
      }
      setLoading(false);
    };

    fetchAssessment();
  }, [assessmentId]);

  if (loading) return <div>Loading...</div>;
  if (!assessment) return <div>Assessment not found.</div>;

  return assessment.is_published ? (
    <AssessmentPublished assessmentId={assessmentId} />
  ) : (
    <AssessmentEditable assessmentId={assessmentId} />
  );
};

export default Preview;
