"use client";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  Users,
  Award,
  Calendar,
  BarChart3,
  Target,
} from "lucide-react";

const GradeAnalytics = ({ gradingData }) => {
  if (!gradingData || gradingData.length === 0) {
    return null;
  }

  // Calculate analytics
  const totalStudents = gradingData.length;
  const averageGrade = gradingData.reduce((sum, s) => sum + s.finalGrade.numeric, 0) / totalStudents;
  const averageAttendance = gradingData.reduce((sum, s) => sum + s.attendanceRate, 0) / totalStudents;
  const averageAssessment = gradingData.reduce((sum, s) => sum + s.assessmentAverage, 0) / totalStudents;

  // Grade distribution
  const gradeDistribution = gradingData.reduce((acc, student) => {
    const letter = student.finalGrade.letter;
    acc[letter] = (acc[letter] || 0) + 1;
    return acc;
  }, {});

  // Performance categories
  const excellentStudents = gradingData.filter(s => s.finalGrade.numeric >= 90).length;
  const goodStudents = gradingData.filter(s => s.finalGrade.numeric >= 80 && s.finalGrade.numeric < 90).length;
  const satisfactoryStudents = gradingData.filter(s => s.finalGrade.numeric >= 70 && s.finalGrade.numeric < 80).length;
  const needsImprovementStudents = gradingData.filter(s => s.finalGrade.numeric < 70).length;

  const getGradeColor = (letter) => {
    switch (letter) {
      case 'A': return 'bg-green-100 text-green-800';
      case 'B': return 'bg-blue-100 text-blue-800';
      case 'C': return 'bg-yellow-100 text-yellow-800';
      case 'D': return 'bg-orange-100 text-orange-800';
      case 'F': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Total Students */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Students</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalStudents}</div>
          <p className="text-xs text-muted-foreground">
            Active enrollments
          </p>
        </CardContent>
      </Card>

      {/* Average Grade */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Average Grade</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{averageGrade.toFixed(1)}%</div>
          <p className="text-xs text-muted-foreground">
            Class performance
          </p>
        </CardContent>
      </Card>

      {/* Average Attendance */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg Attendance</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{averageAttendance.toFixed(1)}%</div>
          <p className="text-xs text-muted-foreground">
            Class attendance rate
          </p>
        </CardContent>
      </Card>

      {/* Average Assessment */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg Assessment</CardTitle>
          <Award className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{averageAssessment.toFixed(1)}%</div>
          <p className="text-xs text-muted-foreground">
            Assessment scores
          </p>
        </CardContent>
      </Card>

      {/* Grade Distribution */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Grade Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {Object.entries(gradeDistribution).map(([letter, count]) => (
              <Badge
                key={letter}
                className={`${getGradeColor(letter)} border-0 font-medium`}
              >
                {letter}: {count} students
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance Categories */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Performance Categories
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm">Excellent (90%+)</span>
              <Badge className="bg-green-100 text-green-800 border-0">
                {excellentStudents} students
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Good (80-89%)</span>
              <Badge className="bg-blue-100 text-blue-800 border-0">
                {goodStudents} students
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Satisfactory (70-79%)</span>
              <Badge className="bg-yellow-100 text-yellow-800 border-0">
                {satisfactoryStudents} students
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Needs Improvement (&lt;70%)</span>
              <Badge className="bg-red-100 text-red-800 border-0">
                {needsImprovementStudents} students
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GradeAnalytics;
