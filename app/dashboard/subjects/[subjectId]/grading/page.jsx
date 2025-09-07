"use client";
import React from "react";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import GradingTable from "./_components/GradingTable";
import GradeAnalytics from "./_components/GradeAnalytics";

const GradingPage = ({ params }) => {
  const { subjectId } = React.use(params);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Grading System</h1>
        <p className="text-muted-foreground">
          Comprehensive view of student grades including attendance and assessment scores
        </p>
      </div>
      
      <Suspense fallback={<GradingTableSkeleton />}>
        <GradingTable subjectId={subjectId} />
      </Suspense>
    </div>
  );
};

const GradingTableSkeleton = () => (
  <div className="space-y-4">
    <div className="flex justify-between items-center">
      <Skeleton className="h-10 w-96 bg-[#f5f5f5]" />
      <div className="flex gap-2">
        <Skeleton className="h-10 w-32 bg-[#f5f5f5]" />
        <Skeleton className="h-10 w-32 bg-[#f5f5f5]" />
      </div>
    </div>
    <Skeleton className="h-96 w-full bg-white shadow-sm" />
  </div>
);

export default GradingPage;
