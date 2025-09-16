"use client";
import React, { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import {
  BadgeCheck,
  ListTodo,
  SpellCheck,
  HelpCircle,
  OctagonAlert,
} from "lucide-react";
import dynamic from "next/dynamic";
const Squares = dynamic(() => import("@/Reactbits/Squares/Squares"));
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import StarBorder from "@/Reactbits/StarBorder/StarBorder";
const AssessmentAnalytics = dynamic(() => import("../../../_components/AssessmentAnalytics"));

// Type configuration
const typeMap = {
  "multiple-choice": {
    label: "Multiple Choice",
    icon: ListTodo,
    color: "bg-blue-100 text-blue-800",
  },
  "true-false": {
    label: "True or False",
    icon: SpellCheck,
    color: "bg-yellow-100 text-yellow-800",
  },
  identification: {
    label: "Identification",
    icon: HelpCircle,
    color: "bg-purple-100 text-purple-800",
  },
};

const AssessmentPublished = ({ assessmentId }) => {
  const [assessmentInfo, setAssessmentInfo] = useState(undefined);
  const [questions, setQuestions] = useState([]);
  const [unpublishing, setUnpublishing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [openUnpublishDialog, setOpenUnpublishDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [activeTab, setActiveTab] = useState("preview");
  const router = useRouter();

  useEffect(() => {
    const fetchAssessmentData = async () => {
      try {
        const { data: assessmentData, error: assessmentError } = await supabase
          .from("assessment")
          .select("title, instructions, is_published, question_type")
          .eq("id", assessmentId)
          .eq("is_published", true)
          .single();

        if (assessmentError || !assessmentData) {
          setAssessmentInfo(null);
          return;
        }

        const { data: questionData, error: questionError } = await supabase
          .from("questions")
          .select("*")
          .eq("assessmentId", assessmentId);

        if (questionError) throw questionError;

        const { data: optionsData, error: optionError } = await supabase
          .from("question_option")
          .select("*");

        if (optionError) throw optionError;

        const enrichedQuestions = questionData.map((q) => ({
          ...q,
          options:
            q.type === "multiple-choice" || q.type === "true-false"
              ? optionsData
                  .filter((opt) => opt.questions_id === q.id)
                  .map((opt) => opt.option_text)
              : [],
        }));

        const questionTypes = [...new Set(questionData.map((q) => q.type))];

        setAssessmentInfo({ ...assessmentData, questionTypes });
        setQuestions(enrichedQuestions);
      } catch (err) {
        console.error("Fetch error:", err.message);
        setAssessmentInfo(null);
      }
    };

    if (assessmentId) fetchAssessmentData();
  }, [assessmentId]);

  // Unpublish handler
  const handleUnpublish = async () => {
    setUnpublishing(true);
    const { data, error } = await supabase
      .from("assessment")
      .update({
        is_published: false,
        is_draft: true,
      })
      .eq("id", assessmentId);

    setUnpublishing(false);
    setOpenUnpublishDialog(false);

    if (error) {
      toast.error("Unpublishing failed");
      console.error(error);
    } else {
      toast.success("Assessment unpublished successfully");
      // Force a hard refresh to show the editable view
      window.location.reload();
    }
  };

  // Delete handler
  const handleDelete = async () => {
    setDeleting(true);

    try {
      // First delete all assessment submissions if any exist
      const { error: submissionsError } = await supabase
        .from("assessment_submission")
        .delete()
        .eq("assessmentId", assessmentId);

      if (submissionsError) throw submissionsError;

      // Get all questions for this assessment
      const { data: questions, error: questionsError } = await supabase
        .from("questions")
        .select("id")
        .eq("assessmentId", assessmentId);

      if (questionsError) throw questionsError;

      // Delete options for each question
      for (const question of questions || []) {
        const { error: optionsError } = await supabase
          .from("question_option")
          .delete()
          .eq("question_id", question.id.toString());

        if (optionsError) throw optionsError;
      }

      // Delete all questions
      const { error: deleteQuestionsError } = await supabase
        .from("questions")
        .delete()
        .eq("assessmentId", assessmentId);

      if (deleteQuestionsError) throw deleteQuestionsError;

      // Finally delete the assessment
      const { error: deleteAssessmentError } = await supabase
        .from("assessment")
        .delete()
        .eq("id", assessmentId);

      if (deleteAssessmentError) throw deleteAssessmentError;

      toast.success("Assessment deleted successfully");

      // Navigate back to the assessment page
      const pathParts = window.location.pathname.split("/");
      const subjectId = pathParts[pathParts.indexOf("subjects") + 1];
      router.push(`/dashboard/subjects/${subjectId}/assessment`);
    } catch (error) {
      toast.error("Failed to delete assessment");
      console.error(error);
    } finally {
      setDeleting(false);
      setOpenDeleteDialog(false);
    }
  };

  // Show only "Unavailable" card if not found or unpublished
  if (assessmentInfo === null) {
    return (
      <div className="flex items-center justify-center h-[45vh]">
        <div className="max-w-xl mx-auto bg-red-50 border border-red-200 text-red-700 rounded-lg p-10 shadow-sm">
          <h2 className="text-xl font-bold mb-2 flex items-center gap-1">
            <OctagonAlert size={20} /> Assessment Unavailable
          </h2>
          <p className="text-sm leading-relaxed">
            This assessment is either not published yet or no longer exists.
            Please check with the instructor or try again later.
          </p>
        </div>
      </div>
    );
  }

  if (assessmentInfo === undefined) {
    return <p className="hidden">Loading assessment...</p>;
  }

  return (
    <section>
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-4">
          <h2 className="text-[1.8rem] font-semibold tracking-tighter">
            Assessment Preview
          </h2>
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab("preview")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === "preview"
                  ? "bg-white text-[#27568b] shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Preview
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === "analytics"
                  ? "bg-white text-[#27568b] shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Analytics
            </button>
          </div>
        </div>
        
        <div className="flex gap-2">
          <AlertDialog
            open={openUnpublishDialog}
            onOpenChange={setOpenUnpublishDialog}
          >
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="border-orange-300 text-orange-700 hover:bg-orange-50"
              >
                Unpublish Assessment
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-none shadow-sm w-full transition duration-300 px-8 py-6">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-xl text-orange-600">
                  Unpublish this assessment?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This will make the assessment unavailable to students and return it to draft mode. 
                  You can edit it and republish it later.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex items-center">
                <AlertDialogCancel onClick={() => setOpenUnpublishDialog(false)}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  className="bg-orange-600 hover:bg-orange-700"
                  onClick={handleUnpublish}
                  disabled={unpublishing}
                >
                  {unpublishing ? "Unpublishing..." : "Yes, Unpublish It"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog
            open={openDeleteDialog}
            onOpenChange={setOpenDeleteDialog}
          >
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                className="bg-red-600 hover:bg-red-700"
              >
                Delete Assessment
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-none shadow-sm w-full transition duration-300 px-8 py-6">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-xl text-red-600">
                  Delete this assessment?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the
                  assessment, all its questions, options, and any student submissions from the
                  database.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex items-center">
                <AlertDialogCancel onClick={() => setOpenDeleteDialog(false)}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  className="bg-red-600 hover:bg-red-700"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Yes, Delete It"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "preview" && (
        <div className="space-y-4">
          {/* Header */}
          {assessmentInfo && (
          <Card className="bg-[#27568b] shadow-md relative overflow-hidden">
            <div className="absolute w-full bg-zinc-800/60 top-0 h-14 blur-2xl"></div>
            <div className="absolute w-full bg-zinc-800/60 bottom-0 h-10 blur-2xl"></div>
            <div className="absolute w-full top-1/2 -translate-y-1/2 opacity-15">
              <Squares
                speed={0.5}
                squareSize={40}
                direction="diagonal"
                borderColor="#fcfcfc"
                hoverFillColor="#f3f6fc"
              />
            </div>
            <CardHeader className="relative z-10">
              <CardTitle className="flex justify-end gap-2">
                <div className="flex items-center gap-2 text-white">
                  <StarBorder
                    as="button"
                    className="custom-class"
                    color="white"
                    speed="3s"
                  >
                    {" "}
                    {assessmentInfo.question_type}
                  </StarBorder>
                  <StarBorder
                    as="button"
                    className="custom-class"
                    color="white"
                    speed="3s"
                  >
                    {" "}
                    {assessmentInfo.is_published === true
                      ? "Published"
                      : "Ongoing"}
                  </StarBorder>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center max-w-3xl mx-auto text-white relative z-10">
              <h2 className="text-5xl font-extrabold tracking-tighter leading-12 text-shadow-lg">
                {assessmentInfo.title}
              </h2>
            </CardContent>
            <CardFooter></CardFooter>
          </Card>
        )}

        {/* Questions */}
        <div className="flex flex-col gap-4">
          {questions.map((q, index) => {
            const TypeIcon = typeMap[q.type]?.icon;
            const badgeClass = typeMap[q.type]?.color;

            return (
              <div
                key={q.id}
                className="px-8 py-8 relative bg-white shadow-sm
           rounded-bl-xl rounded-br-xl rounded-tr-xl rounded-tl-lg overflow-hidden border border-gray-300"
              >
                <div className="absolute -top-0 left-0 z-10">
                  <div
                    className="relative bg-[#27568b] text-white text-shadow-lg font-medium px-4 py-1.5 
                rounded-br-xl border-b-[1px] border-r-[1px] border-gray-300 shadow-sm"
                  >
                    {q.type}
                    <div
                      className="absolute -top-[16px] left-0 w-4 h-4 rounded-bl-lg 
                  shadow-[-6px_6px_#27568b] bg-transparent"
                    ></div>
                    <div
                      className="absolute -top-[28px] left-2 w-4 h-5 rounded-bl-md 
                  shadow-[-6px_6px_#d1d5db] bg-transparent"
                    ></div>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-6">
                  {TypeIcon && (
                    <TypeIcon
                      className={`w-5 h-5 ${badgeClass} rounded-full p-1`}
                    />
                  )}
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${badgeClass}`}
                  >
                    {typeMap[q.type]?.label}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-gray-800">
                  {index + 1}. {q.question_text}
                </h3>

                {q.type === "multiple-choice" && (
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    {q.options.map((opt, idx) => {
                      const letter = String.fromCharCode(65 + idx);
                      return (
                        <li
                          key={idx}
                          className={`${
                            idx === q.answerIndex ? "font-bold text-blue-700" : ""
                          }`}
                        >
                          {letter}. {opt}
                        </li>
                      );
                    })}
                  </ul>
                )}

                {q.type === "true-false" && (
                  <div className="space-y-1 text-gray-700">
                    {["True", "False"].map((val, idx) => (
                      <p
                        key={val}
                        className={`${
                          val === q.answer ? "font-bold text-yellow-800" : ""
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}. {val}
                      </p>
                    ))}
                  </div>
                )}

                {q.type === "identification" && (
                  <p className="italic text-gray-600"></p>
                )}

                <div className="mt-4 inline-flex items-center gap-1.5 text-sm shadow-md font-medium text-green-700 bg-green-100 px-3 border border-gray-300 py-1 rounded-md w-fit">
                  <BadgeCheck size={16} />
                  Correct Answer:{" "}
                  <span className="ml-1 font-semibold">
                    {q.type === "multiple-choice"
                      ? String.fromCharCode(65 + q.answerIndex) + 
                        `. ${q.options[q.answerIndex]}`
                      : q.answer}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === "analytics" && (
        <div className="mt-6">
          <AssessmentAnalytics assessmentId={assessmentId} />
        </div>
      )}
    </section>
  );
};

export default AssessmentPublished;
