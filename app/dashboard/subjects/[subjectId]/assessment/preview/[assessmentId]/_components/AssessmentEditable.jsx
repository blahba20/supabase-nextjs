"use client";
import React, { useEffect, useState } from "react";
import { supabase } from "@/utils/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import AssessmentDetailsForm from "./AssessmentDetailsForm";
import QuestionManager from "./QuestionManager";
import QuestionSaver from "./QuestionSaver";
import dynamic from "next/dynamic";
const AssessmentAnalytics = dynamic(() => import("../../../_components/AssessmentAnalytics"));

const QUESTION_TYPES = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True or False",
  IDENTIFICATION: "Identification",
};

const AssessmentEditable = ({ assessmentId }) => {
  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [openPublishDialog, setOpenPublishDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [activeTab, setActiveTab] = useState("edit");
  const router = useRouter();

  // Calculate total points whenever questions change
  useEffect(() => {
    if (questions.length > 0 && assessment) {
      const totalPoints = questions.reduce(
        (sum, q) => sum + (Number(q.points) || 0),
        0
      );
      setAssessment((prev) => ({ ...prev, total_points: totalPoints }));
    }
  }, [questions]);

  // Fetch assessment details
  useEffect(() => {
    const fetchAssessment = async () => {
      // Fetch assessment data
      const { data, error } = await supabase
        .from("assessment")
        .select("*")
        .eq("id", assessmentId)
        .single();

      if (error) {
        toast.error("Failed to load assessment");
        console.error(error);
      } else {
        setAssessment(data);

        // Fetch questions
        const { data: questionData, error: questionError } = await supabase
          .from("questions")
          .select("*")
          .eq("assessmentId", assessmentId);

        if (questionError) {
          console.error("Error fetching questions:", questionError);
        } else {
          // Process questions and fetch options for multiple choice questions
          const processedQuestions = await Promise.all(
            questionData.map(async (question) => {
              // If it's a multiple choice question, fetch options from question_option table
              if (question.type === QUESTION_TYPES.MULTIPLE_CHOICE) {
                const { data: optionData, error: optionError } = await supabase
                  .from("question_option")
                  .select("option_text")
                  .eq("question_id", question.id.toString())
                  .order("id", { ascending: true });

                if (optionError) {
                  console.error("Error fetching options:", optionError);
                  const options = question.options || [];
                  const answerIndex = question.answer
                    ? options.findIndex((opt) => opt === question.answer)
                    : -1;
                  return {
                    ...question,
                    options: options,
                    answerIndex: answerIndex >= 0 ? answerIndex : undefined,
                  };
                }

                // Map option data to array of option texts
                const options = optionData.map((opt) => opt.option_text);
                const answerIndex = question.answer
                  ? options.findIndex((opt) => opt === question.answer)
                  : -1;
                return {
                  ...question,
                  options: options,
                  answerIndex: answerIndex >= 0 ? answerIndex : undefined,
                };
              } else {
                // For non-multiple choice questions, ensure options is an empty array
                return {
                  ...question,
                  options: [],
                  answerIndex: undefined, // Non-multiple choice questions don't use answerIndex
                };
              }
            })
          );

          setQuestions(processedQuestions || []);
        }
      }
      setLoading(false);
    };

    fetchAssessment();
  }, [assessmentId]);

  // Question management functions
  const handleRemoveQuestion = (id) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const handleQuestionChange = (id, key, value) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== id) return q;

        const updatedQuestion = {
          ...q,
          [key]: value,
        };

        // Reset other fields when question type changes
        if (key === "type") {
          if (value === QUESTION_TYPES.MULTIPLE_CHOICE) {
            updatedQuestion.options = q.options?.length
              ? q.options
              : ["", "", ""];
            updatedQuestion.answerIndex = undefined;
          } else {
            updatedQuestion.options = [];
            updatedQuestion.answer = "";
            updatedQuestion.answerIndex = undefined;
          }
        }

        // Ensure points is always defined
        if (typeof updatedQuestion.points !== "number") {
          updatedQuestion.points = 1;
        }

        return updatedQuestion;
      })
    );
  };

  const handleOptionChange = (id, index, value) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id
          ? {
              ...q,
              options: q.options.map((opt, i) => (i === index ? value : opt)),
            }
          : q
      )
    );
  };

  const handleAddOption = (id, e) => {
    e.preventDefault();
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, options: [...q.options, ""] } : q))
    );
  };

  const handleRemoveOption = (id, index) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id
          ? {
              ...q,
              options: q.options.filter((_, i) => i !== index),
              answer: q.answer === q.options[index] ? "" : q.answer,
            }
          : q
      )
    );
  };

  // Update handler using the enhanced QuestionSaver component
  const handleUpdate = async () => {
    setSaving(true);

    try {
      console.log("=== STARTING ASSESSMENT UPDATE ===");
      console.log("Assessment ID:", assessmentId);
      console.log("Total questions:", questions.length);
      console.log("All questions:", questions.map(q => ({ id: q.id, type: typeof q.id, isNew: q.isNew, question_text: q.question_text })));

      // Validate assessment details before updating
      if (!assessment.title || assessment.title.trim() === "") {
        toast.error("Assessment title is required");
        setSaving(false);
        return;
      }

      // Update assessment details with improved validation
      const { data: updatedAssessment, error: assessmentError } = await supabase
        .from("assessment")
        .update({
          title: assessment.title.trim(),
          instructions: assessment.instructions || "",
          exam_type: assessment.exam_type || "",
          duration_hours: parseInt(assessment.duration_hours) || 0,
          duration_minutes: parseInt(assessment.duration_minutes) || 0,
          total_points: parseInt(assessment.total_points) || 0,
          publish_date: assessment.publish_date || null,
          published_time: assessment.published_time || null,
          course_components: assessment.course_components || "",
          question_type: assessment.question_type || "",
          is_draft: true,  // Ensure it stays in draft mode
          updatedAt: new Date().toISOString(),
        })
        .eq("id", assessmentId)
        .select()
        .single();

      if (assessmentError) {
        console.error("Assessment update error:", assessmentError);
        toast.error(`Failed to update assessment: ${assessmentError.message}`);
        throw assessmentError;
      }

      console.log("Assessment details updated successfully:", updatedAssessment);
      toast.success("Assessment details updated");

      // Validate questions before saving
      const invalidQuestions = questions.filter(q => !q.question_text || q.question_text.trim() === "");
      if (invalidQuestions.length > 0) {
        toast.error(`${invalidQuestions.length} question(s) have empty text. Please fill in all question texts.`);
        setSaving(false);
        return;
      }

      // Separate new and existing questions with detailed logging
      const newQuestions = questions.filter((q) => {
        // Consider a question new if it has a temporary ID or isNew flag is true
        const isNew = q.id && (q.id.toString().startsWith("temp_") || q.isNew === true);
        console.log(`Question ${q.id}: isNew=${isNew}, type=${typeof q.id}, isNewFlag=${q.isNew}`);
        return isNew;
      });
      
      const existingQuestions = questions.filter((q) => {
        // Consider a question existing only if it has a numeric ID and is not marked as new
        const isExisting = q.id && !q.id.toString().startsWith("temp_") && q.isNew !== true && typeof q.id === 'number';
        console.log(`Question ${q.id}: isExisting=${isExisting}, type=${typeof q.id}, isNewFlag=${q.isNew}`);
        return isExisting;
      });
      
      // Extract only numeric IDs for existing questions
      // Filter out any non-numeric IDs to prevent false deletion notifications
      const existingQuestionIds = existingQuestions
        .map((q) => q.id)
        .filter(id => typeof id === 'number' || (typeof id === 'string' && !id.startsWith('temp_') && !isNaN(parseInt(id))));
      
      // If we have any new questions, we should be careful about deletion
      // to prevent false deletion notifications
      const hasNewQuestions = newQuestions.length > 0;
      
      // If we're only adding new questions or have a mix of new and existing questions,
      // we need to be careful about deletion to prevent false deletion notifications
      const questionIdsForDeletion = hasNewQuestions ? [] : existingQuestionIds;
      
      // Flag to indicate if we're only adding new questions (no existing questions)
      const hasOnlyNewQuestions = newQuestions.length > 0 && existingQuestions.length === 0;

      console.log("=== QUESTION CATEGORIZATION ===");
      console.log("New questions:", newQuestions.length, newQuestions.map(q => ({ id: q.id, text: q.question_text })));
      console.log("Existing questions:", existingQuestions.length, existingQuestions.map(q => ({ id: q.id, text: q.question_text })));
      console.log("Existing question IDs:", existingQuestionIds);
      console.log("Has new questions:", hasNewQuestions);
      console.log("Has only new questions:", hasOnlyNewQuestions);
      console.log("Question IDs for deletion:", questionIdsForDeletion);

      // Save new questions using the enhanced QuestionSaver
      if (newQuestions.length > 0) {
        console.log("=== SAVING NEW QUESTIONS USING QUESTIONSAVER ===");
        
        // Use the enhanced saveNewQuestions method
        const saveResult = await QuestionSaver.saveNewQuestions(assessmentId, newQuestions);
        
        if (!saveResult.success) {
          console.error("Failed to save new questions:", saveResult.error);
          toast.error(`Failed to save new questions: ${saveResult.error.message}`);
          throw saveResult.error;
        }
        
        console.log("New questions saved successfully:", saveResult.insertedQuestions);
        toast.success(`${saveResult.insertedQuestions.length} new question(s) saved`);
      }

      // Update existing questions using the enhanced updateExistingQuestions method
      if (existingQuestions.length > 0) {
        console.log("=== UPDATING EXISTING QUESTIONS ===");
        const updateResult = await QuestionSaver.updateExistingQuestions(
          assessmentId,
          existingQuestions
        );
        
        if (!updateResult.success) {
          console.error("Failed to update existing questions:", updateResult.error);
          toast.error(`Failed to update existing questions: ${updateResult.error.message}`);
          throw updateResult.error;
        }
        
        console.log("Existing questions updated successfully:", updateResult.updatedQuestions);
        toast.success(`${updateResult.updatedQuestions?.length || 0} existing question(s) updated`);
      }

      // Delete removed questions using the enhanced deleteRemovedQuestions method
      // Only run this if we don't have any new questions to prevent conflicts
      if (existingQuestions.length > 0 && !hasNewQuestions) {
        console.log("=== DELETING REMOVED QUESTIONS ===");
        const deleteResult = await QuestionSaver.deleteRemovedQuestions(
          assessmentId,
          questionIdsForDeletion
        );
        
        if (!deleteResult.success) {
          console.error("Failed to delete removed questions:", deleteResult.error);
          toast.error(`Failed to delete removed questions: ${deleteResult.error.message}`);
          throw deleteResult.error;
        }
        
        console.log("Removed questions deleted successfully:", deleteResult.deletedQuestions);
        if (deleteResult.deletedCount > 0) {
          toast.success(`${deleteResult.deletedCount} question(s) removed`);
        }
        console.log("Removed questions deleted successfully");
      } else {
        console.log("Skipping question deletion as we're only adding new questions");
      }

      // Refresh questions from database
      console.log("=== REFRESHING QUESTIONS FROM DATABASE ===");
      const refreshResult = await QuestionSaver.refreshQuestionsFromDatabase(
        assessmentId
      );
      if (!refreshResult.success) {
        console.error("Failed to refresh questions:", refreshResult.error);
        toast.error(`Failed to refresh questions: ${refreshResult.error.message}`);
        throw refreshResult.error;
      }

      // Update local state with refreshed questions
      console.log("Questions refreshed successfully:", refreshResult.questions?.length || 0);
      console.log("Refreshed questions:", refreshResult.questions);
      
      // Ensure all refreshed questions have isNew set to false
      const processedRefreshedQuestions = refreshResult.questions.map(q => ({
        ...q,
        isNew: false // Explicitly mark as not new since it's from the database
      }));
      
      console.log("Processed refreshed questions:", processedRefreshedQuestions);
      setQuestions(processedRefreshedQuestions);
      
      console.log("=== ASSESSMENT UPDATE COMPLETED SUCCESSFULLY ===");
      toast.success("Assessment updated successfully");
      
    } catch (error) {
      console.error("=== ASSESSMENT UPDATE FAILED ===");
      console.error("Update error:", error);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
      toast.error(`Update failed: ${error.message || 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  };

  // Publish handler
  const handlePublish = async () => {
    setPublishing(true);
    const { data, error } = await supabase
      .from("assessment")
      .update({
        is_published: true,
        is_draft: false,
      })
      .eq("id", assessmentId);

    setPublishing(false);
    setOpenPublishDialog(false);

    if (error) {
      toast.error("Publishing failed");
      console.error(error);
    } else {
      toast.success("Assessment published successfully");
      // Force a hard refresh to show the published view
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

  if (loading) return <div>Loading assessment...</div>;
  if (!assessment) return <div>Assessment not found</div>;

  return (
    <div className="space-y-6 p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-[#27568b]">
            Draft Assessment Preview
          </h2>
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab("edit")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === "edit"
                  ? "bg-white text-[#27568b] shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Edit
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
          <Button
            onClick={handleUpdate}
            disabled={saving}
            variant="outline"
            className="border-gray-300"
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>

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
                  assessment and all its questions and options from the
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

          <AlertDialog
            open={openPublishDialog}
            onOpenChange={setOpenPublishDialog}
          >
            <AlertDialogTrigger asChild>
              <Button className="bg-[#27568b] hover:bg-[#1e3f66]">
                Publish Assessment
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-none shadow-sm w-full transition duration-300 px-8 py-6">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-xl">
                  Publish this assessment?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Once published, this assessment will be visible to students
                  and cannot be unpublished. However, you can still edit its
                  content afterward.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex items-center">
                <Button
                  variant="outline"
                  onClick={() => setOpenPublishDialog(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-[#27568b] hover:bg-[#1e3f66]"
                  onClick={handlePublish}
                  disabled={publishing}
                >
                  {publishing ? "Publishing..." : "Yes, Publish It"}
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "edit" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block font-medium mb-2 text-gray-700">Title</label>
          <Input
            value={assessment.title || ""}
            onChange={(e) =>
              setAssessment({ ...assessment, title: e.target.value })
            }
            className="bg-[#f5f5f5] border border-gray-300"
          />
        </div>

        <div>
          <label className="block font-medium mb-2 text-gray-700">
            Instructions
          </label>
          <Input
            value={assessment.instructions || ""}
            onChange={(e) =>
              setAssessment({ ...assessment, instructions: e.target.value })
            }
            className="bg-[#f5f5f5] border border-gray-300"
          />
        </div>
      </div>

      <AssessmentDetailsForm
        assessment={assessment}
        setAssessment={setAssessment}
      />

          <QuestionManager
            questions={questions}
            setQuestions={setQuestions}
            assessmentId={assessmentId}
            onQuestionChange={handleQuestionChange}
            onOptionChange={handleOptionChange}
            onAddOption={handleAddOption}
            onRemoveOption={handleRemoveOption}
            onRemoveQuestion={handleRemoveQuestion}
          />
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === "analytics" && (
        <div className="mt-6">
          <AssessmentAnalytics assessmentId={assessmentId} />
        </div>
      )}
    </div>
  );
};

export default AssessmentEditable;
