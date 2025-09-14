"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from "@/utils/supabase/client";

// Debounce utility function
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  ChevronDown,
  ChevronRight,
  User,
  Calendar,
  FileText,
  BookOpen,
  RefreshCw,
  Settings,
  Save,
} from "lucide-react";

export default function GradingTable({ data, period, classType, instructorId, onRefresh, midtermData = null }) {
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [manualGrades, setManualGrades] = useState({});
  const [savingGrades, setSavingGrades] = useState(new Set());
  const [weights, setWeights] = useState(() => {
    if (classType === "Lecture") {
      return {
        attendance: 5,
        quizzes: 25,
        exams: 30,
        recitation: 10,
        homework: 30,
      };
    } else if (classType === "Lecture and Lab") {
      return {
        // Lecture components (should total 100% within lecture portion)
        attendance: 5,
        quizzes: 25,
        exams: 30,
        recitation: 10,
        homework: 30,
        // Laboratory components (should total 100% within lab portion)
        handsOn: 60, // 60% of lab portion
        labReports: 40, // 40% of lab portion
      };
    } else {
      return {
        attendance: 10,
        quizzes: 30,
        exams: 60,
      };
    }
  });
  const [showWeightConfig, setShowWeightConfig] = useState(false);

  // Load existing grades from database
  useEffect(() => {
    const loadExistingGrades = async () => {
      if (!data || data.length === 0) return;

      try {
        const enrollmentIds = data
          .filter(student => student.enrollmentId)
          .map(student => student.enrollmentId);

        if (enrollmentIds.length === 0) return;

        const { data: existingGrades, error } = await supabase
          .from('grades')
          .select('*')
          .in('enrollment_id', enrollmentIds)
          .eq('grading_period', period.toLowerCase());

        if (error) {
          console.error('Error loading grades:', error);
          return;
        }

        // Map grades to student IDs
        const gradesByStudent = {};
        existingGrades?.forEach(grade => {
          const student = data.find(s => s.enrollmentId === grade.enrollment_id);
          if (student) {
            gradesByStudent[student.studentId] = {
              recitation: grade.recitation_grade?.toString() || '',
              homework: grade.homeworks_grade?.toString() || '',
              handsOn: grade.hands_on_grade?.toString() || '',
              labReports: grade.lab_reports_grade?.toString() || '',
            };
          }
        });

        setManualGrades(gradesByStudent);
      } catch (error) {
        console.error('Error loading grades:', error);
      }
    };

    loadExistingGrades();
  }, [data, period]);

  // Helper functions for weight management
  const updateWeight = (component, value) => {
    const numValue = Math.max(0, Math.min(100, parseFloat(value) || 0));
    setWeights(prev => ({
      ...prev,
      [component]: numValue
    }));
  };

  const getTotalWeight = () => {
    return Object.values(weights).reduce((sum, weight) => sum + weight, 0);
  };

  // Auto-save functionality with debounce
  const saveGradeToDatabase = useCallback(async (studentId, gradeType, value) => {
    if (!value || value === '') return;

    const student = data.find(s => s.studentId === studentId);
    if (!student?.enrollmentId) return;

    setSavingGrades(prev => new Set([...prev, `${studentId}-${gradeType}`]));

    try {
      // Get current grades for this student to preserve other values
      const currentGrades = manualGrades[studentId] || {};
      
      console.log('Debug - studentId:', studentId, 'gradeType:', gradeType, 'value:', value);
      console.log('Debug - currentGrades:', currentGrades);
      console.log('Debug - student.enrollmentId:', student.enrollmentId);
      console.log('Debug - period:', period);
      console.log('Debug - instructorId:', instructorId);
      console.log('Debug - typeof instructorId:', typeof instructorId);
      
      // Use the instructor ID passed from parent component
      if (!instructorId) {
        console.error('Instructor ID is required but not provided');
        console.error('Available props:', { data: !!data, period, classType, instructorId, onRefresh: !!onRefresh, midtermData: !!midtermData });
        return;
      }
      
      // Prepare the grade data for upsert
      const gradeData = {
        enrollment_id: student.enrollmentId,
        grading_period: period.toLowerCase(),
        instructor_id: instructorId
      };

      // Only set the specific grade being updated
      if (gradeType === 'recitation') {
        gradeData.recitation_grade = parseFloat(value) || null;
      } else if (gradeType === 'homework') {
        gradeData.homeworks_grade = parseFloat(value) || null;
      } else if (gradeType === 'handsOn') {
        gradeData.hands_on_grade = parseFloat(value) || null;
      } else if (gradeType === 'labReports') {
        gradeData.lab_reports_grade = parseFloat(value) || null;
      }

      console.log('Debug - final gradeData:', JSON.stringify(gradeData, null, 2));

      // First check if grades table exists
      const { data: tableCheck, error: tableError } = await supabase
        .from('grades')
        .select('id')
        .limit(1);

      if (tableError) {
        console.error('Grades table does not exist or is not accessible:', tableError);
        return;
      }

      // Use upsert with conflict resolution
      const { error } = await supabase
        .from('grades')
        .upsert(gradeData, {
          onConflict: 'enrollment_id,grading_period'
        });

      if (error) {
        console.error('Error saving grade:', error);
        console.error('Grade data:', gradeData);
        console.error('Student enrollment ID:', student.enrollmentId);
        // You might want to show a toast notification here
      } else {
        console.log('Grade saved successfully for student:', studentId, 'type:', gradeType, 'value:', value);
      }
    } catch (error) {
      console.error('Error saving grade:', error);
    } finally {
      setSavingGrades(prev => {
        const newSet = new Set(prev);
        newSet.delete(`${studentId}-${gradeType}`);
        return newSet;
      });
    }
  }, [data, period]);

  // Debounced save function
  const debouncedSave = useCallback(
    debounce((studentId, gradeType, value) => {
      saveGradeToDatabase(studentId, gradeType, value);
    }, 1000),
    [saveGradeToDatabase]
  );

  const updateManualGrade = (studentId, gradeType, value) => {
    setManualGrades(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [gradeType]: value
      }
    }));

    // Auto-save after 1 second of no changes
    debouncedSave(studentId, gradeType, value);
  };

  const getManualGrade = (studentId, gradeType) => {
    return manualGrades[studentId]?.[gradeType] || '';
  };

  const calculatePeriodGrade = (student) => {
    const attendance = student.attendance.percentage || 0;
    const quizAvg = calculateQuizAverage(student.quizzes);
    const examAvg = calculateExamAverage(student.exams);
    
    let periodGrade = 0;
    periodGrade += (attendance * weights.attendance) / 100;
    periodGrade += (quizAvg * weights.quizzes) / 100;
    periodGrade += (examAvg * weights.exams) / 100;
    
    if (classType === "Lecture") {
      const recitation = parseFloat(getManualGrade(student.studentId, 'recitation')) || 0;
      const homework = parseFloat(getManualGrade(student.studentId, 'homework')) || 0;
      periodGrade += (recitation * weights.recitation) / 100;
      periodGrade += (homework * weights.homework) / 100;
    } else if (classType === "Lecture and Lab") {
      const recitation = parseFloat(getManualGrade(student.studentId, 'recitation')) || 0;
      const homework = parseFloat(getManualGrade(student.studentId, 'homework')) || 0;
      const handsOn = parseFloat(getManualGrade(student.studentId, 'handsOn')) || 0;
      const labReports = parseFloat(getManualGrade(student.studentId, 'labReports')) || 0;
      
      // Calculate lecture portion (40% of final grade)
      let lectureGrade = 0;
      lectureGrade += (attendance * weights.attendance) / 100;
      lectureGrade += (quizAvg * weights.quizzes) / 100;
      lectureGrade += (examAvg * weights.exams) / 100;
      lectureGrade += (recitation * weights.recitation) / 100;
      lectureGrade += (homework * weights.homework) / 100;
      
      // Calculate lab portion (60% of final grade)
      let labGrade = 0;
      labGrade += (handsOn * weights.handsOn) / 100;
      labGrade += (labReports * weights.labReports) / 100;
      
      // Combine: 40% lecture + 60% lab
      periodGrade = (lectureGrade * 0.4) + (labGrade * 0.6);
    }
    
    return periodGrade;
  };

  const getMidtermGrade = (student) => {
    if (!midtermData) return 0;
    const midtermStudent = midtermData.find(m => m.studentId === student.studentId);
    return midtermStudent ? calculatePeriodGrade(midtermStudent) : 0;
  };

  const getTentativeFinalGrade = (student) => {
    return calculatePeriodGrade(student);
  };

  const calculateFinalGrade = (student) => {
    const currentPeriodGrade = calculatePeriodGrade(student);
    
    // For Finals period, combine with Midterm grade using 1/3 Midterm + 2/3 Finals
    if (period.toLowerCase() === 'finals' && midtermData) {
      const midtermGrade = getMidtermGrade(student);
      if (midtermGrade > 0) {
        return (midtermGrade * 1/3) + (currentPeriodGrade * 2/3);
      }
    }
    
    // For Midterm period or when no midterm data available, return current period grade
    return currentPeriodGrade;
  };

  const toggleRow = (studentId) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(studentId)) {
      newExpanded.delete(studentId);
    } else {
      newExpanded.add(studentId);
    }
    setExpandedRows(newExpanded);
  };

  const getGradeColor = (percentage) => {
    if (percentage >= 90) return "bg-green-100 text-green-800 border-green-200";
    if (percentage >= 80) return "bg-blue-100 text-blue-800 border-blue-200";
    if (percentage >= 70)
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    if (percentage >= 60)
      return "bg-orange-100 text-orange-800 border-orange-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  const formatPercentage = (percentage) => {
    return isNaN(percentage) ? "N/A" : `${percentage.toFixed(1)}%`;
  };

  const calculateQuizAverage = (quizzes) => {
    if (!quizzes || quizzes.length === 0) return 0;
    const total = quizzes.reduce((sum, quiz) => sum + quiz.percentage, 0);
    return total / quizzes.length;
  };

  const calculateExamAverage = (exams) => {
    if (!exams || exams.length === 0) return 0;
    const total = exams.reduce((sum, exam) => sum + exam.percentage, 0);
    return total / exams.length;
  };

  if (!data || data.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Data Available</h3>
          <p className="text-muted-foreground text-center mb-4">
            No grading data found for the {period} period. Students may not have
            any assessments or attendance records yet.
          </p>
          <Button onClick={onRefresh} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Data
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <User className="h-4 w-4" />
              Students Enrolled
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Average Attendance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPercentage(
                data.reduce(
                  (sum, student) => sum + student.attendance.percentage,
                  0
                ) / data.length
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Grading Period
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{period}</div>
          </CardContent>
        </Card>
      </div>

      {/* Weight Configuration */}
      {showWeightConfig && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Grade Component Weights</span>
              <div className="flex items-center gap-2">
                <span className={`text-sm ${getTotalWeight() === 100 ? 'text-green-600' : 'text-red-600'}`}>
                  Total: {getTotalWeight()}%
                </span>
                <Button 
                  onClick={() => setShowWeightConfig(false)} 
                  variant="outline" 
                  size="sm"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Attendance</label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={weights.attendance}
                  onChange={(e) => updateWeight('attendance', e.target.value)}
                  className="text-center"
                />
                <span className="text-xs text-muted-foreground">%</span>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Quizzes</label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={weights.quizzes}
                  onChange={(e) => updateWeight('quizzes', e.target.value)}
                  className="text-center"
                />
                <span className="text-xs text-muted-foreground">%</span>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Exams</label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={weights.exams}
                  onChange={(e) => updateWeight('exams', e.target.value)}
                  className="text-center"
                />
                <span className="text-xs text-muted-foreground">%</span>
              </div>
              {(classType === "Lecture" || classType === "Lecture and Lab") && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Recitation</label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={weights.recitation}
                      onChange={(e) => updateWeight('recitation', e.target.value)}
                      className="text-center"
                    />
                    <span className="text-xs text-muted-foreground">%</span>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Homework</label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={weights.homework}
                      onChange={(e) => updateWeight('homework', e.target.value)}
                      className="text-center"
                    />
                    <span className="text-xs text-muted-foreground">%</span>
                  </div>
                </>
              )}
              {classType === "Lecture and Lab" && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Hands-on Activities</label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={weights.handsOn}
                      onChange={(e) => updateWeight('handsOn', e.target.value)}
                      className="text-center"
                    />
                    <span className="text-xs text-muted-foreground">%</span>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Lab Reports</label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={weights.labReports}
                      onChange={(e) => updateWeight('labReports', e.target.value)}
                      className="text-center"
                    />
                    <span className="text-xs text-muted-foreground">%</span>
                  </div>
                </>
              )}
            </div>
            {getTotalWeight() !== 100 && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="text-sm text-yellow-800">
                  ⚠️ Warning: Total weight should equal 100%. Current total: {getTotalWeight()}%
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Main Grading Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>
              {period.charAt(0).toUpperCase() + period.slice(1)} Grades Overview
            </span>
            <div className="flex items-center gap-2">
              <Button 
                onClick={() => setShowWeightConfig(!showWeightConfig)} 
                variant="outline" 
                size="sm"
              >
                <Settings className="h-4 w-4 mr-2" />
                Weights
              </Button>
              <Button onClick={onRefresh} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]"></TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Student ID</TableHead>
                  <TableHead>Year & Block</TableHead>
                  <TableHead className="text-center">Attendance</TableHead>
                  <TableHead className="text-center">Quizzes</TableHead>
                  <TableHead className="text-center">Exams</TableHead>
                  {(classType === "Lecture" || classType === "Lecture and Lab") && (
                    <>
                      <TableHead className="text-center">Recitation</TableHead>
                      <TableHead className="text-center">Homework</TableHead>
                    </>
                  )}
                  {classType === "Lecture and Lab" && (
                    <>
                      <TableHead className="text-center">Hands-on Activities</TableHead>
                      <TableHead className="text-center">Lab Reports</TableHead>
                    </>
                  )}
                  {period.toLowerCase() === 'finals' && midtermData ? (
                    <>
                      <TableHead className="text-center">Midterm Grade</TableHead>
                      <TableHead className="text-center">Tentative Final</TableHead>
                      <TableHead className="text-center">Final Grade</TableHead>
                    </>
                  ) : (
                    <TableHead className="text-center">Final Grade</TableHead>
                  )}
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((student) => (
                  <React.Fragment key={student.studentId}>
                    <TableRow className="hover:bg-muted/50">
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleRow(student.studentId)}
                          className="p-1"
                        >
                          {expandedRows.has(student.studentId) ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </Button>
                      </TableCell>
                      <TableCell className="font-medium">
                        <div>
                          <div className="font-semibold">
                            {student.studentName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {student.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{student.studentId}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{student.yearLevel}</div>
                          <div className="text-muted-foreground">
                            {student.block}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          className={getGradeColor(
                            student.attendance.percentage
                          )}
                        >
                          {formatPercentage(student.attendance.percentage)}
                        </Badge>
                        <div className="text-xs text-muted-foreground mt-1">
                          {student.attendance.present}/
                          {student.attendance.total} sessions
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          className={getGradeColor(
                            calculateQuizAverage(student.quizzes)
                          )}
                        >
                          {formatPercentage(
                            calculateQuizAverage(student.quizzes)
                          )}
                        </Badge>
                        <div className="text-xs text-muted-foreground mt-1">
                          {student.quizzes.length} quiz
                          {student.quizzes.length !== 1 ? "zes" : ""}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          className={getGradeColor(
                            calculateExamAverage(student.exams)
                          )}
                        >
                          {formatPercentage(
                            calculateExamAverage(student.exams)
                          )}
                        </Badge>
                        <div className="text-xs text-muted-foreground mt-1">
                          {student.exams.length} exam
                          {student.exams.length !== 1 ? "s" : ""}
                        </div>
                      </TableCell>
                      {(classType === "Lecture" || classType === "Lecture and Lab") && (
                        <>
                          <TableCell className="text-center">
                            <div className="relative">
                              <Input
                                type="number"
                                min="0"
                                max="100"
                                value={getManualGrade(student.studentId, 'recitation')}
                                onChange={(e) => updateManualGrade(student.studentId, 'recitation', e.target.value)}
                                className="w-16 h-8 text-center text-sm"
                                placeholder="0"
                              />
                              {savingGrades.has(`${student.studentId}-recitation`) && (
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">
                              %
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="relative">
                              <Input
                                type="number"
                                min="0"
                                max="100"
                                value={getManualGrade(student.studentId, 'homework')}
                                onChange={(e) => updateManualGrade(student.studentId, 'homework', e.target.value)}
                                className="w-16 h-8 text-center text-sm"
                                placeholder="0"
                              />
                              {savingGrades.has(`${student.studentId}-homework`) && (
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">
                              %
                            </div>
                          </TableCell>
                        </>
                      )}
                      {classType === "Lecture and Lab" && (
                        <>
                          <TableCell className="text-center">
                            <div className="relative">
                              <Input
                                type="number"
                                min="0"
                                max="100"
                                value={getManualGrade(student.studentId, 'handsOn')}
                                onChange={(e) => updateManualGrade(student.studentId, 'handsOn', e.target.value)}
                                className="w-16 h-8 text-center text-sm"
                                placeholder="0"
                              />
                              {savingGrades.has(`${student.studentId}-handsOn`) && (
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">
                              %
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="relative">
                              <Input
                                type="number"
                                min="0"
                                max="100"
                                value={getManualGrade(student.studentId, 'labReports')}
                                onChange={(e) => updateManualGrade(student.studentId, 'labReports', e.target.value)}
                                className="w-16 h-8 text-center text-sm"
                                placeholder="0"
                              />
                              {savingGrades.has(`${student.studentId}-labReports`) && (
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">
                              %
                            </div>
                          </TableCell>
                        </>
                      )}
                      {period.toLowerCase() === 'finals' && midtermData ? (
                        <>
                          <TableCell className="text-center">
                            <Badge className={getGradeColor(getMidtermGrade(student))}>
                              {formatPercentage(getMidtermGrade(student))}
                            </Badge>
                            <div className="text-xs text-muted-foreground mt-1">
                              Midterm
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className={getGradeColor(getTentativeFinalGrade(student))}>
                              {formatPercentage(getTentativeFinalGrade(student))}
                            </Badge>
                            <div className="text-xs text-muted-foreground mt-1">
                              Tentative
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className={getGradeColor(calculateFinalGrade(student))}>
                              {formatPercentage(calculateFinalGrade(student))}
                            </Badge>
                            <div className="text-xs text-muted-foreground mt-1">
                              Final
                            </div>
                          </TableCell>
                        </>
                      ) : (
                        <TableCell className="text-center">
                          <Badge className={getGradeColor(calculateFinalGrade(student))}>
                            {formatPercentage(calculateFinalGrade(student))}
                          </Badge>
                          <div className="text-xs text-muted-foreground mt-1">
                            Final
                          </div>
                        </TableCell>
                      )}
                      <TableCell className="text-center">
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>

                    {/* Expanded Row Content */}
                    {expandedRows.has(student.studentId) && (
                      <TableRow>
                        <TableCell colSpan={
                          period.toLowerCase() === 'finals' && midtermData 
                            ? (classType === "Lecture and Lab" ? 14 : classType === "Lecture" ? 12 : 10) 
                            : (classType === "Lecture and Lab" ? 12 : classType === "Lecture" ? 10 : 8)
                        } className="p-0">
                          <div className="bg-muted/30 p-4 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* Quizzes Detail */}
                              <Card>
                                <CardHeader className="pb-3">
                                  <CardTitle className="text-sm">
                                    Quiz Scores
                                  </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                  {student.quizzes.length > 0 ? (
                                    student.quizzes.map((quiz, index) => (
                                      <div
                                        key={quiz.id}
                                        className="flex justify-between items-center p-2 bg-background rounded border"
                                      >
                                        <div>
                                          <div className="font-medium text-sm">
                                            {quiz.title}
                                          </div>
                                          <div className="text-xs text-muted-foreground">
                                            {quiz.score}/{quiz.totalPoints}{" "}
                                            points
                                          </div>
                                        </div>
                                        <Badge
                                          className={getGradeColor(
                                            quiz.percentage
                                          )}
                                          variant="outline"
                                        >
                                          {formatPercentage(quiz.percentage)}
                                        </Badge>
                                      </div>
                                    ))
                                  ) : (
                                    <div className="text-sm text-muted-foreground text-center py-4">
                                      No quizzes taken yet
                                    </div>
                                  )}
                                </CardContent>
                              </Card>

                              {/* Exams Detail */}
                              <Card>
                                <CardHeader className="pb-3">
                                  <CardTitle className="text-sm">
                                    Exam Scores
                                  </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                  {student.exams.length > 0 ? (
                                    student.exams.map((exam, index) => (
                                      <div
                                        key={exam.id}
                                        className="flex justify-between items-center p-2 bg-background rounded border"
                                      >
                                        <div>
                                          <div className="font-medium text-sm">
                                            {exam.title}
                                          </div>
                                          <div className="text-xs text-muted-foreground">
                                            {exam.score}/{exam.totalPoints}{" "}
                                            points • {exam.type}
                                          </div>
                                        </div>
                                        <Badge
                                          className={getGradeColor(
                                            exam.percentage
                                          )}
                                          variant="outline"
                                        >
                                          {formatPercentage(exam.percentage)}
                                        </Badge>
                                      </div>
                                    ))
                                  ) : (
                                    <div className="text-sm text-muted-foreground text-center py-4">
                                      No exams taken yet
                                    </div>
                                  )}
                                </CardContent>
                              </Card>
                            </div>

                            {/* Attendance Detail */}
                            <Card>
                              <CardHeader className="pb-3">
                                <CardTitle className="text-sm">
                                  Attendance Summary
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                <div className="flex items-center justify-between">
                                  <div className="space-y-1">
                                    <div className="text-sm">
                                      <span className="font-medium">
                                        Present:
                                      </span>{" "}
                                      {student.attendance.present} sessions
                                    </div>
                                    <div className="text-sm">
                                      <span className="font-medium">
                                        Total:
                                      </span>{" "}
                                      {student.attendance.total} sessions
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <Badge
                                      className={getGradeColor(
                                        student.attendance.percentage
                                      )}
                                    >
                                      {formatPercentage(
                                        student.attendance.percentage
                                      )}
                                    </Badge>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
