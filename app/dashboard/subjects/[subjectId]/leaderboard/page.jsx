"use client";
"useCache";
import React, { use } from "react";
import dynamic from "next/dynamic";
const LeaderboardTable = dynamic(() =>
  import("./_components/LeaderboardTable")
);

const Leaderboard = ({ params }) => {
  const { subjectId } = use(params);

  return (
    <>
      <LeaderboardTable subjectId={subjectId} />
    </>
  );
};

export default Leaderboard;
