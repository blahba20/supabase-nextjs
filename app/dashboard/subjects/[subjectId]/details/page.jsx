"use client";
import React, { use, useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { twMerge } from "tailwind-merge";
import { Award, CalendarDays, FileText, Percent, Users } from "lucide-react";
import Typewriter from "typewriter-effect";
import { supabase } from "@/utils/supabase/client";
import Image from "next/image";
const Squares = dynamic(() => import("@/Reactbits/Squares/Squares"));
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import CountUp from "@/Reactbits/CountUp/CountUp";
const StarBorder = dynamic(() => import("@/Reactbits/StarBorder/StarBorder"));
const StudentGraphTrends = dynamic(() =>
  import("./_components/StudentGraphTrends")
);

const SubjectDetails = ({ params }) => {
  const [user, setUser] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Fetch user with Supabase auth
  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      
      setUser(user);
      setIsLoaded(true);
    };

    fetchUser();
  }, []);
  const [classInfo, setClassInfo] = useState([]);
  const { subjectId } = use(params);
  const [cardData, setCardData] = useState([]);

  const weekday = ["Sun", "Mon", "Tues", "Wed", "Thur", "Fri", "Sat"];
  const monthly = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const date = new Date();
  const day = weekday[date.getDay()];
  const month = monthly[date.getMonth()];
  const dayNumber = date.getDate();
  const year = date.getFullYear();

  useEffect(() => {
    if (user?.id) {
      subjectId && fetcher();
    }
  }, [user?.id, subjectId]);

  const fetcher = async () => {
    try {
      // 1. Class Information
      const { data: classInfoData, error: classError } = await supabase
        .from("class_information")
        .select("*")
        .eq("instructorId", user.id)
        .eq("id", subjectId);

      if (classError) throw classError;
      setClassInfo(classInfoData);

      // 2. Total Active Students (from enrollments table)
      const { count: totalStudents, error: studentError } = await supabase
        .from("enrollments")
        .select("*", { count: "exact", head: true })
        .eq("class_id", subjectId)
        .eq("status", "active");

      // 3. Total Assessments
      const { count: totalAssessments, error: assessmentError } = await supabase
        .from("assessment")
        .select("*", { count: "exact", head: true })
        .eq("classId", subjectId);

      // 4. Top Performer (with student name)
      const { data: topPerformerData, error: topPerformerError } =
        await supabase
          .from("assessment_submission")
          .select(`
            studentId, 
            score,
            student_id,
            students!fk_submission_student (
              first_name,
              middle_name,
              last_name
            )
          `)
          .eq("classId", subjectId)
          .order("score", { ascending: false })
          .limit(1);

      if (studentError || assessmentError || topPerformerError) {
        console.error(studentError || assessmentError || topPerformerError);
        return;
      }

      setCardData([
        {
          title: "Total Students",
          description: "Currently enrolled",
          value: totalStudents || 0,
          footer: "Updated just now",
          color: "blue",
          icon: <Users size={20} />,
        },
        {
          title: "Total Assessments",
          description: "Created by instructors",
          value: totalAssessments || 0,
          footer: "Updated just now",
          color: "orange",
          icon: <FileText size={20} />,
        },
        {
          title: "Top Performer",
          description: "Based on leaderboard",
          value: topPerformerData?.[0]?.students 
            ? [
                topPerformerData[0].students.first_name,
                topPerformerData[0].students.middle_name,
                topPerformerData[0].students.last_name
              ].filter(Boolean).join(" ").trim()
            : "N/A",
          footer: "Updated today",
          color: "purple",
          icon: <Award size={20} />,
        },
        {
          title: "Average Grade",
          description: "Overall Score",
          value: "N/A",
          footer: "Grading in progress",
          color: "green",
          icon: <Percent size={20} />,
        },
      ]);
    } catch (error) {
      console.error("Fetch Error:", error.message);
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex gap-4">
        <Skeleton className="w-72 h-[95vh] bg-white shadow-sm rounded-l sticky top-4">
          <div className="p-4">
            <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-md"></Skeleton>
            <div className="flex flex-col gap-6 mt-14 mb-20">
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
            </div>
            <Skeleton className="w-full h-14 bg-[#f5f5f5] p-2">
              <Skeleton className="w-10 h-10 bg-white rounded-md"></Skeleton>
            </Skeleton>
          </div>
        </Skeleton>
        <div className="w-full space-y-4">
          <Skeleton className="h-8 w-52 bg-white rounded-full"></Skeleton>
          <Skeleton className="h-80 w-full bg-white shadow-sm rounded-lg"></Skeleton>
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="w-full h-40 rounded-lg bg-white shadow-sm p-2">
              <div className="flex justify-end">
                <Skeleton className="w-10 h-10 rounded-md"></Skeleton>
              </div>
            </Skeleton>
            <Skeleton className="w-full h-40 rounded-lg bg-white shadow-sm p-2">
              <div className="flex justify-end">
                <Skeleton className="w-10 h-10 rounded-md"></Skeleton>
              </div>
            </Skeleton>
            <Skeleton className="w-full h-40 rounded-lg bg-white shadow-sm p-2">
              <div className="flex justify-end">
                <Skeleton className="w-10 h-10 rounded-md"></Skeleton>
              </div>
            </Skeleton>
            <Skeleton className="w-full h-40 rounded-lg bg-white shadow-sm p-2">
              <div className="flex justify-end">
                <Skeleton className="w-10 h-10 rounded-md"></Skeleton>
              </div>
            </Skeleton>
          </div>
          <Skeleton className="h-60 w-full bg-white shadow-sm rounded-lg p-4">
            <Skeleton className="h-14 w-full bg-[#f5f5f5] shadow-sm rounded-md p-2">
              <div className="flex justify-end gap-2">
                <Skeleton className="w-32 h-10 bg-white rounded-md"></Skeleton>
                <Skeleton className="w-32 h-10 bg-white rounded-md"></Skeleton>
              </div>
            </Skeleton>
          </Skeleton>
        </div>
      </div>
    );
  }

  return (
    <section>
      <div>
        <h2 className="text-[1.8rem] font-semibold tracking-tighter mb-4">
          Subject Insights
        </h2>
        {classInfo.map((item, i) => (
          <Card
            key={i}
            className="bg-[#27568b] shadow-md relative overflow-hidden"
          >
            <div className="absolute w-full bg-zinc-800/60 top-0 h-14 blur-2xl"></div>
            <div className="absolute w-full bg-zinc-800/60 bottom-0 h-10 blur-2xl"></div>
            <div className="absolute w-full top-1/2 -translate-y-1/2 opacity-15">
              <Squares
                speed={0.5}
                squareSize={40}
                direction="diagonal"
                borderColor="#fcfcfc"
                hoverFillColor="#f3f6fc"
              />
            </div>
            <CardHeader className="relative z-10">
              <CardTitle className="flex justify-between items-center">
                <div className="inline-flex items-center gap-1.5 text-white">
                  <CalendarDays size={16} />
                  <p>
                    {day}, {month} {dayNumber}, {year}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-white">
                  <StarBorder
                    as="button"
                    className="custom-class"
                    color="white"
                    speed="3s"
                  >
                    {" "}
                    {item.classType}
                  </StarBorder>
                  <StarBorder
                    as="button"
                    className="custom-class"
                    color="white"
                    speed="3s"
                  >
                    {" "}
                    {item.block}
                  </StarBorder>
                  <StarBorder
                    as="button"
                    className="custom-class"
                    color="white"
                    speed="3s"
                  >
                    {" "}
                    {item.yearLevel}
                  </StarBorder>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center max-w-3xl mx-auto text-white relative z-10">
              <h4 className="mb-2 text-xl font-semibold">{item.code}</h4>
              <h2 className="text-5xl font-extrabold tracking-tighter leading-12 text-shadow-lg">
                {item.subject}
              </h2>
            </CardContent>
            <CardFooter>
              <h2 className="text-lg -mt-2.5 font-medium italic tracking-tighter text-center text-white m-auto">
                <Typewriter
                  options={{
                    strings: [
                      "“Empowering minds, one lesson at a time.”",
                      "“The influence of a good teacher can never be erased.”",
                      "“Excellence begins with preparation.”",
                      "“Teaching creates all other professions.”",
                      "“Inspire. Lead. Educate.”",
                    ],
                    autoStart: true,
                    loop: true,
                    delay: 40,
                    deleteSpeed: 10,
                    pauseFor: 2500,
                  }}
                />
              </h2>
            </CardFooter>
          </Card>
        ))}

        <div className="grid grid-cols-4 gap-4 my-4">
          {cardData.map((card, index) => (
            <Card
              key={index}
              className={twMerge(
                "shadow-md border border-gray-300",
                card.color === "blue" &&
                  "border-gray-300 border-l-5 border-l-[#27568b] bg-[#e6eef8]",
                card.color === "orange" &&
                  "border-gray-300 border-l-5 border-l-[#F5A623] bg-[#fdedc8]",
                card.color === "purple" &&
                  "border-gray-300 border-l-5 border-l-[#9B51E0] bg-[#f3eafd]",
                card.color === "green" &&
                  "border-gray-300 border-l-5 border-l-[#27AE60] bg-[#defaea]"
              )}
            >
              <CardHeader className="-my-1 relative">
                <div>
                  <CardTitle>{card.title}</CardTitle>
                  <CardDescription>{card.description}</CardDescription>
                </div>
                <div
                  className={twMerge(
                    "absolute right-3 -top-2 p-2 rounded-md shadow-md",
                    card.color === "blue" && "text-white bg-[#27568b]",
                    card.color === "orange" && "text-white bg-[#F5A623]",
                    card.color === "purple" && "text-white bg-[#9B51E0]",
                    card.color === "green" && "text-white bg-[#27AE60]"
                  )}
                >
                  <span>{card.icon}</span>
                </div>
              </CardHeader>
              <CardContent className="-my-2">
                <p className="font-bold tracking-tighter text-[1.8rem]">
                  {["Total Students", "Total Assessments"].includes(
                    card.title
                  ) ? (
                    <CountUp
                      from={0}
                      to={card.value}
                      separator=","
                      direction="up"
                      duration={1}
                      className="count-up-text"
                    />
                  ) : (
                    card.value
                  )}
                </p>
              </CardContent>

              <CardFooter className="-my-2">
                <p className="text-sm text-muted-foreground">{card.footer}</p>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* Graph Section */}
        <StudentGraphTrends subjectId={subjectId} />
      </div>
    </section>
  );
};

export default SubjectDetails;
