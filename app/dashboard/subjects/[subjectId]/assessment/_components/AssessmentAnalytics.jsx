"use client";
import React, { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import toast from "react-hot-toast";

const AssessmentAnalytics = ({ assessmentId }) => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        
        // Fetch assessment details
        const { data: assessment, error: assessmentError } = await supabase
          .from("assessment")
          .select("id, title, total_points")
          .eq("id", assessmentId)
          .single();

        if (assessmentError) throw assessmentError;

        // Fetch questions for this assessment
        const { data: questions, error: questionsError } = await supabase
          .from("questions")
          .select("id, question_text, points, type")
          .eq("assessmentId", assessmentId)
          .order("id", { ascending: true });

        if (questionsError) throw questionsError;

        // Fetch all submissions for this assessment
        const { data: submissions, error: submissionsError } = await supabase
          .from("assessment_submission")
          .select("id, studentId, score")
          .eq("assessmentId", assessmentId);

        if (submissionsError) throw submissionsError;

        // Fetch all answers with question and submission details
        const { data: answers, error: answersError } = await supabase
          .from("assessment_answer")
          .select(`
            id,
            questionId,
            submissionId,
            selected_answer,
            is_correct,
            assessment_submission!inner(studentId, assessmentId)
          `)
          .eq("assessment_submission.assessmentId", assessmentId);

        if (answersError) throw answersError;

        // Process analytics data
        const questionAnalytics = questions.map(question => {
          const questionAnswers = answers.filter(answer => answer.questionId === question.id);
          const totalAnswers = questionAnswers.length;
          const correctAnswers = questionAnswers.filter(answer => answer.is_correct).length;
          const incorrectAnswers = totalAnswers - correctAnswers;
          const accuracyRate = totalAnswers > 0 ? (correctAnswers / totalAnswers) * 100 : 0;

          // Get answer distribution for multiple choice questions
          const answerDistribution = {};
          questionAnswers.forEach(answer => {
            const selectedAnswer = answer.selected_answer;
            answerDistribution[selectedAnswer] = (answerDistribution[selectedAnswer] || 0) + 1;
          });

          return {
            ...question,
            totalAnswers,
            correctAnswers,
            incorrectAnswers,
            accuracyRate,
            answerDistribution,
            difficulty: accuracyRate >= 80 ? 'Easy' : accuracyRate >= 60 ? 'Medium' : 'Hard'
          };
        });

        // Calculate overall statistics
        const totalSubmissions = submissions.length;
        const totalQuestions = questions.length;
        const averageScore = submissions.length > 0 
          ? submissions.reduce((sum, sub) => sum + sub.score, 0) / submissions.length 
          : 0;
        
        const overallAccuracy = questionAnalytics.length > 0
          ? questionAnalytics.reduce((sum, q) => sum + q.accuracyRate, 0) / questionAnalytics.length
          : 0;

        setAnalytics({
          assessment,
          questionAnalytics,
          overallStats: {
            totalSubmissions,
            totalQuestions,
            averageScore,
            overallAccuracy,
            totalPossiblePoints: assessment.total_points
          }
        });

      } catch (err) {
        console.error("Error fetching analytics:", err);
        setError(err.message);
        toast.error("Failed to load assessment analytics");
      } finally {
        setLoading(false);
      }
    };

    if (assessmentId) {
      fetchAnalytics();
    }
  }, [assessmentId]);

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800 border-green-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Hard': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getAccuracyIcon = (accuracy) => {
    if (accuracy >= 80) return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (accuracy >= 60) return <AlertCircle className="w-4 h-4 text-yellow-600" />;
    return <TrendingDown className="w-4 h-4 text-red-600" />;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="text-center py-8">
        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Failed to Load Analytics
        </h3>
        <p className="text-gray-600">
          {error || "Unable to fetch assessment analytics data."}
        </p>
      </div>
    );
  }

  const { assessment, questionAnalytics, overallStats } = analytics;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-[#27568b]" />
        <h2 className="text-2xl font-bold text-[#27568b]">
          Assessment Analytics: {assessment.title}
        </h2>
      </div>

      {/* Overall Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Submissions</p>
                <p className="text-2xl font-bold">{overallStats.totalSubmissions}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Average Score</p>
                <p className="text-2xl font-bold">
                  {overallStats.averageScore.toFixed(1)}/{overallStats.totalPossiblePoints}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Overall Accuracy</p>
                <p className="text-2xl font-bold">{overallStats.overallAccuracy.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600">Total Questions</p>
                <p className="text-2xl font-bold">{overallStats.totalQuestions}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Per-Question Analytics */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-900">Question Performance</h3>
        
        {questionAnalytics.map((question, index) => (
          <Card key={question.id} className="border border-gray-200">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg font-medium text-gray-900">
                    Question {index + 1}
                  </CardTitle>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                    {question.question_text}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  {getAccuracyIcon(question.accuracyRate)}
                  <Badge className={getDifficultyColor(question.difficulty)}>
                    {question.difficulty}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="pt-0">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Accuracy Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Accuracy Rate</span>
                    <span className="font-medium">{question.accuracyRate.toFixed(1)}%</span>
                  </div>
                  <Progress value={question.accuracyRate} className="h-2" />
                </div>

                {/* Response Statistics */}
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Responses:</span>
                    <span className="font-medium">{question.totalAnswers}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">Correct:</span>
                    <span className="font-medium text-green-600">{question.correctAnswers}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-red-600">Incorrect:</span>
                    <span className="font-medium text-red-600">{question.incorrectAnswers}</span>
                  </div>
                </div>

                {/* Question Details */}
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Type:</span>
                    <span className="font-medium capitalize">{question.type.replace('-', ' ')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Points:</span>
                    <span className="font-medium">{question.points}</span>
                  </div>
                </div>
              </div>

              {/* Answer Distribution for Multiple Choice */}
              {question.type === 'multiple-choice' && Object.keys(question.answerDistribution).length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Answer Distribution</h4>
                  <div className="space-y-2">
                    {Object.entries(question.answerDistribution).map(([answer, count]) => (
                      <div key={answer} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 truncate flex-1">{answer}</span>
                        <div className="flex items-center gap-2 ml-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-500 h-2 rounded-full"
                              style={{ width: `${(count / question.totalAnswers) * 100}%` }}
                            />
                          </div>
                          <span className="font-medium w-8 text-right">{count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AssessmentAnalytics;
