/**
 * Grade calculation utilities for the comprehensive grading system
 */

export const GRADE_WEIGHTS = {
  ATTENDANCE: 0.3,  // 30% weight for attendance
  ASSESSMENTS: 0.7, // 70% weight for assessments
};

export const GRADE_THRESHOLDS = {
  A: 90,
  B: 80,
  C: 70,
  D: 60,
  F: 0,
};

export const GRADE_COLORS = {
  A: 'bg-green-100 text-green-800',
  B: 'bg-blue-100 text-blue-800',
  C: 'bg-yellow-100 text-yellow-800',
  D: 'bg-orange-100 text-orange-800',
  F: 'bg-red-100 text-red-800',
};

/**
 * Calculate final grade based on attendance rate and assessment average
 * @param {number} attendanceRate - Attendance percentage (0-100)
 * @param {number} assessmentAverage - Assessment average percentage (0-100)
 * @returns {Object} Grade object with letter, numeric value, and color
 */
export const calculateFinalGrade = (attendanceRate, assessmentAverage) => {
  const finalGrade = (attendanceRate * GRADE_WEIGHTS.ATTENDANCE) + 
                    (assessmentAverage * GRADE_WEIGHTS.ASSESSMENTS);
  
  const letter = getGradeLetter(finalGrade);
  
  return {
    letter,
    numeric: finalGrade,
    color: GRADE_COLORS[letter],
  };
};

/**
 * Get letter grade based on numeric score
 * @param {number} score - Numeric score (0-100)
 * @returns {string} Letter grade
 */
export const getGradeLetter = (score) => {
  if (score >= GRADE_THRESHOLDS.A) return 'A';
  if (score >= GRADE_THRESHOLDS.B) return 'B';
  if (score >= GRADE_THRESHOLDS.C) return 'C';
  if (score >= GRADE_THRESHOLDS.D) return 'D';
  return 'F';
};

/**
 * Calculate attendance rate from attendance records
 * @param {Array} attendanceRecords - Array of attendance records
 * @returns {number} Attendance rate percentage
 */
export const calculateAttendanceRate = (attendanceRecords) => {
  if (!attendanceRecords || attendanceRecords.length === 0) return 0;
  
  const presentCount = attendanceRecords.filter(record => 
    record.status === 'present'
  ).length;
  
  return (presentCount / attendanceRecords.length) * 100;
};

/**
 * Calculate assessment average from submission scores
 * @param {Array} submissions - Array of assessment submissions
 * @returns {number} Assessment average percentage
 */
export const calculateAssessmentAverage = (submissions) => {
  if (!submissions || submissions.length === 0) return 0;
  
  const totalScore = submissions.reduce((sum, submission) => 
    sum + submission.score, 0
  );
  
  return totalScore / submissions.length;
};

/**
 * Get performance category based on grade
 * @param {number} grade - Numeric grade (0-100)
 * @returns {Object} Performance category with label and color
 */
export const getPerformanceCategory = (grade) => {
  if (grade >= 90) {
    return { label: 'Excellent', color: 'text-green-600' };
  }
  if (grade >= 80) {
    return { label: 'Good', color: 'text-blue-600' };
  }
  if (grade >= 70) {
    return { label: 'Satisfactory', color: 'text-yellow-600' };
  }
  if (grade >= 60) {
    return { label: 'Needs Improvement', color: 'text-orange-600' };
  }
  return { label: 'Failing', color: 'text-red-600' };
};

/**
 * Calculate class statistics from grading data
 * @param {Array} gradingData - Array of student grading data
 * @returns {Object} Class statistics
 */
export const calculateClassStatistics = (gradingData) => {
  if (!gradingData || gradingData.length === 0) {
    return {
      totalStudents: 0,
      averageGrade: 0,
      averageAttendance: 0,
      averageAssessment: 0,
      gradeDistribution: {},
      performanceDistribution: {
        excellent: 0,
        good: 0,
        satisfactory: 0,
        needsImprovement: 0,
        failing: 0,
      },
    };
  }

  const totalStudents = gradingData.length;
  
  const averageGrade = gradingData.reduce((sum, student) => 
    sum + student.finalGrade.numeric, 0
  ) / totalStudents;
  
  const averageAttendance = gradingData.reduce((sum, student) => 
    sum + student.attendanceRate, 0
  ) / totalStudents;
  
  const averageAssessment = gradingData.reduce((sum, student) => 
    sum + student.assessmentAverage, 0
  ) / totalStudents;

  // Grade distribution
  const gradeDistribution = gradingData.reduce((acc, student) => {
    const letter = student.finalGrade.letter;
    acc[letter] = (acc[letter] || 0) + 1;
    return acc;
  }, {});

  // Performance distribution
  const performanceDistribution = {
    excellent: gradingData.filter(s => s.finalGrade.numeric >= 90).length,
    good: gradingData.filter(s => s.finalGrade.numeric >= 80 && s.finalGrade.numeric < 90).length,
    satisfactory: gradingData.filter(s => s.finalGrade.numeric >= 70 && s.finalGrade.numeric < 80).length,
    needsImprovement: gradingData.filter(s => s.finalGrade.numeric >= 60 && s.finalGrade.numeric < 70).length,
    failing: gradingData.filter(s => s.finalGrade.numeric < 60).length,
  };

  return {
    totalStudents,
    averageGrade,
    averageAttendance,
    averageAssessment,
    gradeDistribution,
    performanceDistribution,
  };
};

/**
 * Export grades to CSV format
 * @param {Array} gradingData - Array of student grading data
 * @param {Object} classInfo - Class information
 * @returns {string} CSV content
 */
export const exportGradesToCSV = (gradingData, classInfo) => {
  const headers = [
    'Student ID',
    'Name',
    'Attendance Rate (%)',
    'Assessment Average (%)',
    'Total Assessments',
    'Final Grade (%)',
    'Letter Grade',
    'Performance Category'
  ];

  const rows = gradingData.map(student => [
    student.studentId,
    student.name,
    student.attendanceRate.toFixed(1),
    student.assessmentAverage.toFixed(1),
    student.totalAssessments,
    student.finalGrade.numeric.toFixed(1),
    student.finalGrade.letter,
    getPerformanceCategory(student.finalGrade.numeric).label
  ]);

  const csvContent = [headers, ...rows]
    .map(row => row.join(','))
    .join('\n');

  return csvContent;
};

/**
 * Validate grading data structure
 * @param {Object} studentData - Student grading data
 * @returns {boolean} True if valid
 */
export const validateGradingData = (studentData) => {
  const requiredFields = [
    'studentId',
    'name',
    'attendanceRate',
    'assessmentAverage',
    'totalAssessments'
  ];

  return requiredFields.every(field => 
    studentData.hasOwnProperty(field) && 
    studentData[field] !== null && 
    studentData[field] !== undefined
  );
};
