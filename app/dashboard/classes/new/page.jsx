"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { Loader2Icon } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/utils/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

const ClassInformation = dynamic(() => import("./components/ClassInformation"));

const ClassesDashboard = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [instructorName, setInstructorName] = useState("");
  const [loadingUser, setLoadingUser] = useState(true);

  const [form, setForm] = useState({
    subject: "",
    code: "",
    room: "",
    startClass: "",
    endClass: "",
  });
  const [block, setBlock] = useState("");
  const [classType, setClassType] = useState("");
  const [yearLevel, setYearLevel] = useState("");
  const [classDay, setClassDay] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // 🔹 Fetch authenticated user and instructor name
  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        toast.error("Please log in again.");
        router.replace("/login");
        return;
      }

      setUser(user);

      // Fetch instructor name from profiles table
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();

      if (profileError) {
        console.error(profileError);
        toast.error("Failed to fetch instructor profile.");
      } else {
        setInstructorName(profileData?.full_name || "Instructor");
      }

      setLoadingUser(false);
    };

    fetchUser();
  }, [router]);

  // Time Format
  const to12HourFormat = (timeStr) => {
    if (!timeStr) return "";
    const [hour, minute] = timeStr.split(":");
    const h = parseInt(hour, 10);
    const period = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 || 12;
    return `${String(hour12).padStart(2, "0")}:${minute} ${period}`;
  };

  const handleOnChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleTimeZone = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: to12HourFormat(e.target.value),
    }));
  };

  const handleBlock = useCallback((value) => setBlock(value), []);
  const handleClassType = useCallback((value) => setClassType(value), []);
  const handleYearLevel = useCallback((value) => setYearLevel(value), []);
  const handleClassDay = useCallback((value) => setClassDay(value), []);


  const handleOnSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setIsLoading(true);

    if (
      !form.subject ||
      !form.code ||
      !form.room ||
      !block ||
      !classType ||
      !yearLevel ||
      !form.startClass ||
      !form.endClass ||
      !classDay
    ) {
      toast.error("Please complete all required fields.");
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.from("class_information").insert(
        {
          subject: form.subject,
          code: form.code,
          room: form.room,
          block,
          classType,
          yearLevel,
          startClass: form.startClass,
          endClass: form.endClass,
          classDay,
          date: new Date().toISOString().split("T")[0], // current date
          classId: uuidv4(),
          instructorId: user.id, // FK to auth.users
        }
      ).select();

      if (error) {
        console.error(error);
        toast.error(error.message || "Failed to create class.");
      } else {
        toast.success("Class created successfully!", { duration: 3000 });
        if (data && data.length > 0) {
          const classRecord = data[0];
          router.replace(`/dashboard/subjects/${classRecord.id}/details`);
        } else {
          // Fallback to dashboard if no data returned
          router.replace(`/dashboard`);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  if (loadingUser) {
    return (
      <div className="max-w-[1180px] mx-auto p-4">
        <Skeleton className="h-8 w-52 bg-white rounded-full mb-6"></Skeleton>
        <Skeleton className="bg-white px-8 py-6 rounded-lg shadow-sm space-y-6">
          <Skeleton className="py-7.5 rounded-md"></Skeleton>
        </Skeleton>
      </div>
    );
  }

  return (
    <section className="max-w-[1180px] mx-auto p-4">
      <h2 className="text-[1.8rem] font-semibold tracking-tight mb-4">
        Create Classes
      </h2>
      <form onSubmit={handleOnSubmit} className="flex flex-col gap-4">
        <ClassInformation
          handleOnChange={handleOnChange}
          setBlock={handleBlock}
          setClassType={handleClassType}
          setYearLevel={handleYearLevel}
          handleTimeZone={handleTimeZone}
          setClassDay={handleClassDay}
        />
        <div className="flex justify-end items-center gap-2 mt-2">
          <a href="/dashboard">
            <button
              type="button"
              className="px-6 py-2 bg-white border border-gray-300 font-semibold cursor-pointer rounded-lg hover:bg-[#fcfcfc] text-sm shadow-sm transition-colors duration-300"
            >
              Cancel
            </button>
          </a>
          <button
            type="submit"
            disabled={isLoading}
            className={`relative inline-flex items-center justify-center gap-2 px-6 py-[9px] rounded-lg text-white font-semibold transition-colors duration-300 text-sm shadow-sm cursor-pointer ${
              isLoading
                ? "bg-[#1e3f66] cursor-not-allowed opacity-80"
                : "bg-[#27568b] hover:bg-[#1e3f66]"
            }`}
          >
            {isLoading ? (
              <>
                <Loader2Icon className="animate-spin w-5 h-5" />
                <span>Creating...</span>
              </>
            ) : (
              "Create Class"
            )}
          </button>
        </div>
      </form>
    </section>
  );
};

export default ClassesDashboard;
