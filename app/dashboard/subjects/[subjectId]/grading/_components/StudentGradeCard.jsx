"use client";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  User,
  Calendar,
  FileText,
  TrendingUp,
  Award,
  Clock,
} from "lucide-react";

const StudentGradeCard = ({ student, onSelect, isSelected }) => {
  const getPerformanceColor = (grade) => {
    if (grade >= 90) return "text-green-600";
    if (grade >= 80) return "text-blue-600";
    if (grade >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getAttendanceColor = (rate) => {
    if (rate >= 90) return "bg-green-500";
    if (rate >= 80) return "bg-blue-500";
    if (rate >= 70) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <Card 
      className={`cursor-pointer transition-all hover:shadow-md ${
        isSelected ? 'ring-2 ring-blue-500 shadow-md' : ''
      }`}
      onClick={() => onSelect(student)}
    >
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User size={16} />
            <span className="text-sm font-medium truncate">
              {student.name}
            </span>
          </div>
          <Badge className={`${student.finalGrade.color} border-0 text-xs`}>
            {student.finalGrade.letter}
          </Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          ID: {student.studentId}
        </p>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {/* Final Grade */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp size={14} className={getPerformanceColor(student.finalGrade.numeric)} />
            <span className="text-sm font-medium">Final Grade</span>
          </div>
          <span className={`text-sm font-bold ${getPerformanceColor(student.finalGrade.numeric)}`}>
            {student.finalGrade.numeric.toFixed(1)}%
          </span>
        </div>

        {/* Attendance */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar size={14} />
              <span className="text-xs">Attendance</span>
            </div>
            <span className="text-xs font-medium">
              {student.attendanceRate.toFixed(1)}%
            </span>
          </div>
          <Progress 
            value={student.attendanceRate} 
            className="h-1.5"
            style={{
              '--progress-background': getAttendanceColor(student.attendanceRate)
            }}
          />
        </div>

        {/* Assessments */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText size={14} />
              <span className="text-xs">Assessments</span>
            </div>
            <span className="text-xs font-medium">
              {student.assessmentAverage.toFixed(1)}%
            </span>
          </div>
          <Progress 
            value={student.assessmentAverage} 
            className="h-1.5"
          />
        </div>

        {/* Total Assessments */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award size={14} />
            <span className="text-xs">Tests Taken</span>
          </div>
          <Badge variant="outline" className="text-xs">
            {student.totalAssessments}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};

export default StudentGradeCard;
