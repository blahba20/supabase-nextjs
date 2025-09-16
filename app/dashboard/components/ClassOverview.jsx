"use client";
"useCache";

import React, { useEffect, useState } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CircleFadingPlus, MoreVertical } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import Image from "next/image";
import useSWR from "swr";
import toast from "react-hot-toast";
import { supabase } from "@/utils/supabase/client"; // ✅ Use client export
import dynamic from "next/dynamic";
import TiltCard from "@/app/props/TiltCard";
import { Skeleton } from "@/components/ui/skeleton";

const StarBorder = dynamic(() => import("@/Reactbits/StarBorder/StarBorder"));
const SpotlightCard = dynamic(() =>
  import("@/Reactbits/SpotlightCard/SpotlightCard")
);

const ClassOverview = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [storedLength, setStoredLength] = useState(1);
  const [deletingClass, setDeletingClass] = useState(null);

  // 🔹 Get Supabase auth user
  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };

    getUser();

    // Listen for auth changes
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // 🔹 Fetch classes for this instructor
  const fetcher = async (instructorId) => {
    if (!instructorId) return [];
    const { data, error } = await supabase
      .from("class_information")
      .select("*")
      .eq("instructorId", instructorId) // 🔹 updated FK column
      .order("createdat", { ascending: false });

    if (error) throw new Error("Failed to load classes.");
    return data;
  };

  const shouldFetch = user?.id;
  const {
    data: classInfo = [],
    error,
    mutate,
  } = useSWR(
    shouldFetch ? ["class_information", user.id] : null,
    shouldFetch ? () => fetcher(user.id) : null,
    { revalidateOnFocus: false, shouldRetryOnError: false }
  );

  // 🔹 Delete class
  const handleDeleteClass = async (classId, className) => {
    setDeletingClass(classId);
    try {
      const { error } = await supabase
        .from("class_information")
        .delete()
        .eq("id", classId)
        .eq("instructorId", user.id);

      if (error) throw error;

      toast.success(`"${className}" deleted successfully.`);
      mutate();
    } catch (error) {
      toast.error("Failed to delete class.");
      console.error(error);
    } finally {
      setDeletingClass(null);
    }
  };

  // 🔹 Cache class length
  useEffect(() => {
    const cachedLength = localStorage.getItem("classLength");
    if (cachedLength) setStoredLength(parseInt(cachedLength, 10));
  }, []);

  useEffect(() => {
    if (classInfo.length > 0) {
      localStorage.setItem("classLength", classInfo.length.toString());
      setStoredLength(classInfo.length);
    }
  }, [classInfo]);

  const skeletonCount = classInfo.length > 0 ? classInfo.length : storedLength;

  useEffect(() => {
    if (error) toast.error(error.message);
  }, [error]);

  if (loading) {
    return (
      <div className="max-w-[1180px] mx-auto p-4 space-y-4">
        <Skeleton className="h-8 w-52 rounded-full" />
        <div className="grid auto-rows-min gap-4 md:grid-cols-2">
          {[...Array(skeletonCount)].map((_, i) => (
            <Skeleton key={i} className="h-64 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (!user) return <p>Please login to view your classes.</p>;

  return (
    <section className="max-w-[1180px] mx-auto p-4">
      <h2 className="text-[1.8rem] font-semibold mb-4">Your Classes</h2>
      <div className="flex flex-col gap-4">
        <div className="grid auto-rows-min gap-4 md:grid-cols-2">
          {/* 🔹 Create Class Card */}
          <a href="/dashboard/classes/new">
            <Card className="border-2 border-gray-300 border-dotted h-64 flex items-center justify-center hover:bg-[#fcfcfc] transition">
              <CardContent className="inline-flex items-center gap-1.5 text-lg font-bold text-[#27568b]">
                <p>Create Classes</p>
                <CircleFadingPlus />
              </CardContent>
            </Card>
          </a>

          {/* 🔹 Class Cards */}
          {classInfo.map((item) => (
            <TiltCard key={item.id}>
              <SpotlightCard spotlightColor="rgba(255, 255, 255, 0.3)">
                <Card className="h-64 bg-gradient-to-r from-[#21446b] to-[#2b639e] text-white relative overflow-hidden shadow-md z-[1]">
                  {/* Decorations */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="size-64 bg-zinc-800/20 rounded-full absolute -top-16 right-10 z-0 blur-2xl shadow-sm" />
                    <div className="size-64 bg-zinc-800/40 rounded-full absolute -bottom-0 left-36 z-0 blur-2xl shadow-sm" />
                  </div>

                  {/* Delete Button */}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button
                        className="absolute top-2 right-2 z-20 p-2 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
                        disabled={deletingClass === item.id}
                      >
                        {deletingClass === item.id ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <MoreVertical size={16} />
                        )}
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Class</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete{" "}
                          <strong>{item.subject}</strong>? This action is
                          permanent.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() =>
                            handleDeleteClass(item.id, item.subject)
                          }
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>

                  {/* Clickable Content */}
                  <a
                    href={`/dashboard/subjects/${item.id}/details`}
                    className="block h-full"
                  >
                    <CardHeader>
                      <CardTitle className="flex gap-2">
                        <StarBorder color="white">{item.yearLevel}</StarBorder>
                        <StarBorder color="white">{item.classType}</StarBorder>
                        <StarBorder color="white">{item.room}</StarBorder>
                      </CardTitle>
                      <CardAction>
                        <Image
                          className="absolute top-4 right-4 w-20 h-20 object-contain z-10"
                          src="/PsuLogo.png"
                          height={80}
                          width={80}
                          alt="PSU Logo"
                        />
                      </CardAction>
                    </CardHeader>
                    <CardContent>
                      <div>
                        <h4>{item.code}</h4>
                        <h2 className="text-2xl font-bold mt-2">
                          {item.subject}
                        </h2>
                        <p className="text-sm mt-1.5">
                          {(() => {
                            try {
                              const days = JSON.parse(item.classDay); // convert string → array
                              return Array.isArray(days)
                                ? days.join("/ ")
                                : item.classDay;
                            } catch {
                              return item.classDay; // fallback if not JSON
                            }
                          })()}
                          {" "}
                          • {item.startClass} - {item.endClass} • {item.block}
                        </p>
                      </div>
                      <div className="absolute bottom-2 right-4 text-sm">
                        <p>Created At {item.date}</p>
                      </div>
                    </CardContent>
                  </a>
                </Card>
              </SpotlightCard>
            </TiltCard>
          ))}
        </div>

        <div className="bg-muted/50 min-h-[100vh] flex-1 rounded-xl md:min-h-min" />
      </div>
    </section>
  );
};

export default ClassOverview;
