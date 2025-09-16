"use client";
import React, { useEffect, useState } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CircleFadingPlus } from "lucide-react";
import Image from "next/image";
import useSWR from "swr";
import toast from "react-hot-toast";
import { supabase } from "@/utils/supabase/client";
import dynamic from "next/dynamic";
import TiltCard from "@/app/props/TiltCard";
import { Skeleton } from "@/components/ui/skeleton";
const SpotlightCard = dynamic(() =>
  import("@/Reactbits/SpotlightCard/SpotlightCard")
);
const StarBorder = dynamic(() => import("@/Reactbits/StarBorder/StarBorder"));

const fetcher = async (instructorId, classId) => {
  const { data, error } = await supabase
    .from("assessment")
    .select("*")
    .eq("classId", classId)
    .eq("instructorId", instructorId)
    .order("createdAt", { ascending: false });

  if (error) throw new Error("Oops! Failed to load class data. Try again.");
  return data;
};

const AssessmentOverview = ({ subjectId }) => {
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
  const [storedLength, setStoredLength] = useState(1);
  console.log(storedLength);
  const shouldFetch = user?.id;

  const { data: assessmentInfo = [], error } = useSWR(
    shouldFetch ? ["assessment"] : null,
    shouldFetch ? () => fetcher(user.id, subjectId) : null,
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    }
  );

  useEffect(() => {
    const cachedLength = localStorage.getItem("assessmntLength");
    if (cachedLength) {
      storedLength(parseInt(cachedLength, 10));
    }
  }, []);

  useEffect(() => {
    if (assessmentInfo.length > 0) {
      localStorage.setItem(
        "assessmentLength",
        assessmentInfo.length.toString()
      );
      setStoredLength(assessmentInfo.length);
    }
  }, [assessmentInfo]);

  const skeletonCount = assessmentInfo.length > 0 ? assessmentInfo.length : storedLength;

  useEffect(() => {
    if (error) {
      toast.error(error.message, {
        duration: 3000,
      });
    }
  }, [error]);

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
          <div className="grid auto-rows-min gap-4 md:grid-cols-2">
            {[...new Array(1)].map((_, i) => (
              <Skeleton
                key={skeletonCount}
                className="h-64 w-full rounded-lg bg-white shadow-sm"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <section>
      <h2 className="text-[1.8rem] font-semibold tracking-tighter mb-4">
        Assessment
      </h2>
      <div className="flex flex-1 flex-col gap-4">
        <div className="grid auto-rows-min gap-4 md:grid-cols-2">
          <a href={`/dashboard/subjects/${subjectId}/assessment/create`}>
            <Card className="border-2 border-gray-300 border-dotted h-64 bg-white hover:bg-[#fcfcfc] transition duration-200 flex items-center justify-center">
              <CardContent className="inline-flex items-center text-lg gap-1.5 font-bold text-[#27568b]">
                <p>Create Assessment</p>
                <CircleFadingPlus />
              </CardContent>
            </Card>
          </a>
          {assessmentInfo.map((item, i) => (
            <TiltCard key={i}>
              <SpotlightCard spotlightColor="rgba(255, 255, 255, 0.3)">
                <a
                  href={`/dashboard/subjects/${subjectId}/assessment/preview/${item.id}`}
                >
                  <Card className="h-64 bg-gradient-to-r from-[#21446b] to-[#2b639e] text-white relative overflow-hidden shadow-md z-[1]">
                    <div className="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2">
                      <div className="size-64 bg-zinc-800/20 rounded-full absolute -top-16 right-10 z-0  blur-2xl shadow-sm"></div>
                      <div className="size-64 bg-zinc-800/40 rounded-full absolute -bottom-0 left-36 z-0   blur-2xl shadow-sm"></div>
                    </div>
                    <CardHeader>
                      <CardTitle className="flex gap-2">
                        <StarBorder
                          as="button"
                          className="custom-class"
                          color="white"
                          speed="3s"
                        >
                          {item.semester_type ? `${item.semester_type} - ${item.exam_type}` : item.exam_type}
                        </StarBorder>
                        {item.is_published && (
                          <StarBorder
                            as="button"
                            className="custom-class"
                            color="white"
                            speed="3s"
                          >
                            Published
                          </StarBorder>
                        )}
                      </CardTitle>
                      <CardAction className="rounded-full outline-[3px] outline-white -outline-offset-[3px]">
                        <Image
                          className="absolute top-4 right-4 w-20 h-20 object-contain custom-style z-10"
                          src={"/PsuLogo.png"}
                          height={80}
                          width={80}
                          alt="PSU Logo"
                        />
                        <div className="bg-white size-18 rounded-full absolute right-5 top-5 blur-sm opacity-80"></div>
                      </CardAction>
                    </CardHeader>
                    <CardContent>
                      <div className=" relative z-10">
                        <h4>
                          {item.course_components}
                        </h4>
                        <h2 className="text-[1.9rem] font-bold tracking-tighter mt-2 leading-9 text-shadow-lg">
                          {item.title}
                        </h2>
                      </div>
                      <div className="absolute bottom-2 right-4 text-sm tracking-wide">
                        <p>Created At {item.createdAt}</p>
                      </div>
                    </CardContent>
                  </Card>
                </a>
              </SpotlightCard>
            </TiltCard>
          ))}
        </div>
        <div className="bg-muted/50 min-h-[100vh] flex-1 rounded-xl md:min-h-min" />
      </div>
    </section>
  );
};

export default AssessmentOverview;
