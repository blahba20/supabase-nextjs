"use client";
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  User,
  Calendar,
  FileText,
  TrendingUp,
  Award,
  Mail,
  GraduationCap,
  Users,
} from "lucide-react";

const GradeDetailModal = ({ student, isOpen, onClose }) => {
  if (!student) return null;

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

  const getPerformanceCategory = (grade) => {
    if (grade >= 90) return { label: 'Excellent', color: 'bg-green-100 text-green-800' };
    if (grade >= 80) return { label: 'Good', color: 'bg-blue-100 text-blue-800' };
    if (grade >= 70) return { label: 'Satisfactory', color: 'bg-yellow-100 text-yellow-800' };
    if (grade >= 60) return { label: 'Needs Improvement', color: 'bg-orange-100 text-orange-800' };
    return { label: 'Failing', color: 'bg-red-100 text-red-800' };
  };

  const performance = getPerformanceCategory(student.finalGrade.numeric);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User size={20} />
            Student Grade Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Student Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <GraduationCap size={18} />
                Student Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Name</label>
                  <p className="font-medium">{student.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Student ID</label>
                  <p className="font-medium">{student.studentId}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Grade Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp size={18} />
                Grade Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">Final Grade</p>
                  <p className={`text-2xl font-bold ${getPerformanceColor(student.finalGrade.numeric)}`}>
                    {student.finalGrade.numeric.toFixed(1)}%
                  </p>
                </div>
                <div className="text-right">
                  <Badge className={`${student.finalGrade.color} border-0 text-lg px-3 py-1`}>
                    {student.finalGrade.letter}
                  </Badge>
                  <p className="text-sm mt-1">
                    <Badge className={`${performance.color} border-0`}>
                      {performance.label}
                    </Badge>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Calendar size={16} />
                    <span className="text-sm font-medium">Attendance</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>Rate</span>
                      <span className="font-medium">{student.attendanceRate.toFixed(1)}%</span>
                    </div>
                    <Progress 
                      value={student.attendanceRate} 
                      className="h-2"
                      style={{
                        '--progress-background': getAttendanceColor(student.attendanceRate)
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Weight: 30% of final grade
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText size={16} />
                    <span className="text-sm font-medium">Assessments</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>Average</span>
                      <span className="font-medium">{student.assessmentAverage.toFixed(1)}%</span>
                    </div>
                    <Progress value={student.assessmentAverage} className="h-2" />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Weight: 70% of final grade
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Assessment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Award size={18} />
                Assessment Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-full">
                    <FileText size={16} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">Total Assessments Taken</p>
                    <p className="text-sm text-muted-foreground">
                      Completed assessments in this course
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="text-lg px-3 py-1">
                  {student.totalAssessments}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Grade Calculation Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Grade Calculation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Attendance ({student.attendanceRate.toFixed(1)}%) × 30%</span>
                  <span className="font-medium">
                    {(student.attendanceRate * 0.3).toFixed(1)} points
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Assessments ({student.assessmentAverage.toFixed(1)}%) × 70%</span>
                  <span className="font-medium">
                    {(student.assessmentAverage * 0.7).toFixed(1)} points
                  </span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between items-center font-bold">
                  <span>Final Grade</span>
                  <span className={getPerformanceColor(student.finalGrade.numeric)}>
                    {student.finalGrade.numeric.toFixed(1)}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GradeDetailModal;
