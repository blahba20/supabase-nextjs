"use client";

import { useState, useEffect, use } from "react";
import { supabase } from "@/utils/supabase/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Users, BookOpen, FileText, Calendar } from "lucide-react";
import GradingTable from "./_components/GradingTable";

export default function GradingPage({ params }) {
  const resolvedParams = use(params);
  const [loading, setLoading] = useState(true);
  const [classInfo, setClassInfo] = useState(null);
  const [students, setStudents] = useState([]);
  const [gradingData, setGradingData] = useState({
    midterm: [],
    finals: [],
  });
  const [activeTab, setActiveTab] = useState("midterm");
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchGradingData();
  }, [resolvedParams.subjectId]);

  const fetchGradingData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get class information
      const { data: classData, error: classError } = await supabase
        .from("class_information")
        .select("*")
        .eq("id", resolvedParams.subjectId)
        .single();

      if (classError) throw classError;
      console.log('Debug - classData:', classData);
      setClassInfo(classData);

      // Get enrolled students
      const { data: studentsData, error: studentsError } = await supabase
        .from("enrollments")
        .select(
          `
          id,
          student_id,
          students (
            id,
            student_id,
            first_name,
            middle_name,
            last_name,
            email,
            year_level,
            block
          )
        `
        )
        .eq("class_id", resolvedParams.subjectId)
        .eq("status", "active");

      if (studentsError) throw studentsError;
      setStudents(studentsData || []);

      // Fetch grading data for both periods with student data
      if (studentsData && studentsData.length > 0) {
        await Promise.all([
          fetchPeriodData("midterm", studentsData),
          fetchPeriodData("finals", studentsData),
        ]);
      }
    } catch (error) {
      console.error("Error fetching grading data:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchPeriodData = async (semesterType, studentsData = null) => {
    try {
      const studentsToUse = studentsData || students;
      const studentIds = studentsToUse.map((s) => s.student_id);
      if (studentIds.length === 0) return;

      // Fetch attendance data
      const { data: attendanceData, error: attendanceError } = await supabase
        .from("attendance")
        .select(
          `
          student_id,
          status,
          attendance_codes!inner (
            class_id,
            created_at
          )
        `
        )
        .in("student_id", studentIds)
        .eq("attendance_codes.class_id", resolvedParams.subjectId);

      // Map semester type to match database values
      const dbSemesterType = semesterType === "midterm" ? "Midterm" : "Finals";

      // Fetch assessment submissions (quizzes and exams)
      const { data: assessmentData, error: assessmentError } = await supabase
        .from('assessment_submission')
        .select(`
          id,
          studentId,
          student_id,
          score,
          submittedAt,
          assessmentId,
          assessment (
            id,
            title,
            exam_type,
            total_points,
            semester_type,
            course_components,
            classId
          )
        `)
        .eq('classId', resolvedParams.subjectId)

      if (assessmentError) {
        console.error('Assessment query error:', assessmentError)
      }

      // Filter by semester type after fetching
      const filteredAssessments = assessmentData?.filter(
        (submission) => submission.assessment?.semester_type === dbSemesterType
      ) || []

      console.log('Debug - Semester type:', dbSemesterType)
      console.log('Debug - All assessments:', assessmentData?.length || 0)
      console.log('Debug - Filtered assessments:', filteredAssessments.length)
      console.log('Debug - Sample assessment:', filteredAssessments[0]);

      // Process and group the data
      const processedData = studentsToUse.map((student) => {
        const studentAttendance =
          attendanceData?.filter((a) => a.student_id === student.student_id) ||
          [];

        const studentAssessments =
          filteredAssessments?.filter(
            (a) => a.studentId === student.students.student_id ||
                   a.student_id === student.student_id
          ) || [];

        // Group assessments by type using exact exam_type values
        const quizzes = studentAssessments.filter(
          (a) => a.assessment?.exam_type === "Quiz"
        );
        const exams = studentAssessments.filter(
          (a) =>
            a.assessment?.exam_type &&
            ["Midterm", "Final"].includes(a.assessment.exam_type)
        );

        // Calculate attendance percentage
        const totalSessions = studentAttendance.length;
        const presentSessions = studentAttendance.filter(
          (a) => a.status === "present"
        ).length;
        const attendancePercentage =
          totalSessions > 0 ? (presentSessions / totalSessions) * 100 : 0;

        return {
          enrollmentId: student.id,
          studentId: student.students.student_id,
          studentName: `${student.students.first_name} ${
            student.students.middle_name || ""
          } ${student.students.last_name}`.trim(),
          email: student.students.email,
          yearLevel: student.students.year_level,
          block: student.students.block,
          attendance: {
            percentage: attendancePercentage,
            present: presentSessions,
            total: totalSessions,
          },
          quizzes: quizzes.map((q) => ({
            id: q.assessment.id,
            title: q.assessment.title,
            score: q.score,
            totalPoints: q.assessment.total_points,
            percentage:
              q.assessment.total_points > 0
                ? (q.score / q.assessment.total_points) * 100
                : 0,
            submittedAt: q.submittedAt,
          })),
          exams: exams.map((e) => ({
            id: e.assessment.id,
            title: e.assessment.title,
            type: e.assessment.exam_type,
            score: e.score,
            totalPoints: e.assessment.total_points,
            percentage:
              e.assessment.total_points > 0
                ? (e.score / e.assessment.total_points) * 100
                : 0,
            submittedAt: e.submittedAt,
          })),
        };
      });

      setGradingData((prev) => ({
        ...prev,
        [semesterType]: processedData,
      }));
    } catch (error) {
      console.error(`Error fetching ${semesterType} data:`, error);
    }
  };

  const getGradeColor = (percentage) => {
    if (percentage >= 90) return "bg-green-100 text-green-800";
    if (percentage >= 80) return "bg-blue-100 text-blue-800";
    if (percentage >= 70) return "bg-yellow-100 text-yellow-800";
    if (percentage >= 60) return "bg-orange-100 text-orange-800";
    return "bg-red-100 text-red-800";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading grading data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={fetchGradingData} variant="outline">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Grading Management
          </h1>
          <p className="text-muted-foreground">
            Manage grades for {classInfo?.subject} - {classInfo?.code}{" "}
            {classInfo?.block}
          </p>
        </div>
        <Button onClick={fetchGradingData} variant="outline">
          <Calendar className="h-4 w-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Class Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Students
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{students.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Class Type</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classInfo?.classType}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Year Level</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classInfo?.yearLevel}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Room</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classInfo?.room}</div>
          </CardContent>
        </Card>
      </div>

      {/* Grading Periods Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="midterm" className="flex items-center gap-2">
            <Badge variant="outline">Midterm</Badge>
            Midterm Period
          </TabsTrigger>
          <TabsTrigger value="finals" className="flex items-center gap-2">
            <Badge variant="outline">Finals</Badge>
            Finals Period
          </TabsTrigger>
        </TabsList>

        <TabsContent value="midterm" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Midterm Grading</CardTitle>
              <CardDescription>
                View and manage midterm grades for all students
              </CardDescription>
            </CardHeader>
            <CardContent>
              <GradingTable
                data={gradingData.midterm}
                period="midterm"
                classType={classInfo?.classType}
                instructorId={classInfo?.instructorId}
                onRefresh={() => fetchPeriodData("midterm")}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="finals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Finals Grading</CardTitle>
              <CardDescription>
                View and manage finals grades for all students
              </CardDescription>
            </CardHeader>
            <CardContent>
              <GradingTable
                data={gradingData.finals}
                period="finals"
                classType={classInfo?.classType}
                instructorId={classInfo?.instructorId}
                onRefresh={() => fetchPeriodData("finals")}
                midtermData={gradingData.midterm}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
