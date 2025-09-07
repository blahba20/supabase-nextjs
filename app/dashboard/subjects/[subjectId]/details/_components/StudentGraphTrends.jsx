"use client";
import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { CalendarDays, Funnel } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format, sub } from "date-fns";
import { supabase } from "@/utils/supabase/client";
import LeaderboardHistory from "./LeaderboardHistory";
import { Separator } from "@/components/ui/separator";

const StudentProgressChart = ({ subjectId }) => {
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [filtered, setFiltered] = useState(null);
  const [courseComponentsList, setCourseComponentsList] = useState([]);
  const [user, setUser] = useState(null);

  // Fetch user with Supabase auth
  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      
      setUser(user);
    };

    fetchUser();
  }, []);

  useEffect(() => {
    const fetchComponents = async () => {
      if (!user || !subjectId) return;

      const { data, error } = await supabase
        .from("assessment")
        .select("course_components")
        .eq("classId", subjectId);

      if (error) {
        console.error("Component fetch error:", error.message);
      } else {
        const unique = Array.from(
          new Set(data.map((d) => d.course_components).filter(Boolean))
        );
        setCourseComponentsList(unique);
      }
    };

    fetchComponents();
  }, [user, subjectId]);

  useEffect(() => {
    const fetchData = async () => {
      if (!selectedComponent || !user) return;

      const { data: assessments, error: assessmentError } = await supabase
        .from("assessment")
        .select("id, course_components, total_points, createdAt, classId")
        .eq("classId", subjectId)
        .eq("course_components", selectedComponent)
        .order("createdAt", { ascending: true });

      if (assessmentError) {
        console.error("Assessment error:", assessmentError.message);
        return;
      }

      if (!assessments || assessments.length === 0) {
        setFiltered(null);
        return;
      }

      const assessment = assessments[0];
      const { data: submissions, error: submissionError } = await supabase
        .from("assessment_submission")
        .select("score")
        .eq("assessmentId", assessment.id);

      if (submissionError) {
        console.error("Submission error:", submissionError.message);
        return;
      }

      const totalPoints = assessment.total_points;
      const scores = submissions.map((s) => s.score);

      // Pass/Fail — threshold is now 75%
      const total = scores.length;
      const passed = scores.filter((s) => s >= totalPoints * 0.75).length;
      const failed = total - passed;

      // Average percentage
      const average =
        total > 0
          ? parseFloat(
              (
                (scores.reduce((a, b) => a + b, 0) / (total * totalPoints)) *
                100
              ).toFixed(2)
            )
          : 0;

      setFiltered([
        {
          name: selectedComponent,
          average,
          passed,
          failed,
          date: new Date(assessment.createdAt),
        },
      ]);
    };

    fetchData();
  }, [selectedComponent, user, subjectId]);

  return (
    <div className=" bg-white border-t-5 border-t-[#27568b] border border-gray-300 shadow-sm py-4 px-6 rounded-lg w-full relative">
      <div className="flex items-center justify-between shadow-md bg-[#f5f5f5] border border-gray-300 py-2.5 px-4 rounded-md">
        <div>
          <h4 className="font-semibold tracking-tight text-[#27568b]">
            Student Performance Dashboard
          </h4>
          <p className="text-muted-foreground text-sm">Assessment Overview</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-[150px]">
            <CalendarDays
              size={16}
              className="absolute left-2.5 top-1/2 -translate-y-1/2"
            />
            <Input
              readOnly
              value={
                filtered?.[0]?.date
                  ? format(filtered[0].date, "yyyy-MM-dd")
                  : ""
              }
              className="w-full pl-8 bg-white shadow-sm border border-gray-300"
            />
          </div>
          <Select onValueChange={setSelectedComponent}>
            <SelectTrigger className="w-[150px] bg-white border border-gray-300 cursor-pointer shadow-sm">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent className="space-y-1 shadow-sm border border-gray-300">
              {courseComponentsList.length > 0 ? (
                courseComponentsList.map((component, i) => (
                  <SelectItem key={i} value={component}>
                    {component}
                  </SelectItem>
                ))
              ) : (
                <SelectItem value="No Components" disabled>
                  No Components
                </SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered ? (
        <div className="grid grid-cols-1 gap-4 mt-4">
          <div className="p-2 pb-0 rounded-md bg-[#fcfcfc] border border-gray-300">
            <ResponsiveContainer width="100%" height={380}>
              <BarChart
                data={filtered}
                barCategoryGap={24}
                margin={{ top: 30, right: 30, left: 0, bottom: 20 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#dedede"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: "#666" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#666" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                    fontSize: "0.9rem",
                    border: "none",
                  }}
                  cursor={{ fill: "rgba(0, 0, 0, 0.04)" }}
                  formatter={(value, name) => {
                    if (name === "Average Score") {
                      return [`${value}%`, name];
                    }
                    return [value, name];
                  }}
                />
                <Bar
                  dataKey="average"
                  fill="#F5A623"
                  name="Average Score"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="passed"
                  fill="#27AE60"
                  name="Passed"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="failed"
                  fill="#E74C3C"
                  name="Failed"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <Separator />
          <LeaderboardHistory
            subjectId={subjectId}
            selectedComponent={selectedComponent}
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-muted-foreground text-center py-10 gap-2.5">
          <Funnel size={30} />
          Please filter by assessment to view performance data
        </div>
      )}
    </div>
  );
};

export default StudentProgressChart;
