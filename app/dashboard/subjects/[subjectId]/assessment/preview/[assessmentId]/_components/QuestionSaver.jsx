"use client";
import { supabase } from "@/utils/supabase/client";
import toast from "react-hot-toast";

const QUESTION_TYPES = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True or False",
  IDENTIFICATION: "Identification",
};

class QuestionSaver {
  static async saveNewQuestions(assessmentId, newQuestions) {
    try {
      console.log("=== STARTING saveNewQuestions ===");
      console.log("Assessment ID:", assessmentId, typeof assessmentId);
      console.log("New questions count:", newQuestions.length);
      console.log("New questions data:", JSON.stringify(newQuestions, null, 2));

      if (newQuestions.length === 0) {
        console.log("No new questions to save");
        return { success: true, insertedQuestions: [] };
      }

      // Validate assessmentId
      const numericAssessmentId = parseInt(assessmentId);
      if (isNaN(numericAssessmentId)) {
        throw new Error(`Invalid assessmentId: ${assessmentId}`);
      }

      // Process each question individually for better error tracking
      const insertedQuestions = [];
      
      for (let i = 0; i < newQuestions.length; i++) {
        const q = newQuestions[i];
        console.log(`\n--- Processing question ${i + 1} ---`);
        console.log("Question data:", q);
        console.log("Question ID:", q.id, "isNew flag:", q.isNew);
        
        // Prepare question data - using exact column names from schema
        const questionData = {
          assessmentId: numericAssessmentId,
          question_text: q.question_text || "",
          type: q.type || QUESTION_TYPES.MULTIPLE_CHOICE,
          points: parseInt(q.points) || 1,
          answer: "",
          answer_index: null,
          "createdAt": new Date().toISOString(),
          "updatedAt": new Date().toISOString()
        };
        
        // Test if assessment exists first
        const { data: assessmentExists, error: assessmentCheckError } = await supabase
          .from("assessment")
          .select("id")
          .eq("id", numericAssessmentId)
          .single();
        
        if (assessmentCheckError || !assessmentExists) {
          console.error(`Assessment ${numericAssessmentId} not found:`, assessmentCheckError);
          throw new Error(`Assessment ${numericAssessmentId} does not exist`);
        }
        
        console.log(`Assessment ${numericAssessmentId} exists, proceeding with question insertion`);
        
        // Set answer based on question type
        if (q.type === QUESTION_TYPES.MULTIPLE_CHOICE) {
          if (q.answerIndex !== undefined && q.options && q.options[q.answerIndex]) {
            questionData.answer = q.options[q.answerIndex];
            questionData.answer_index = q.answerIndex;
          }
        } else {
          questionData.answer = q.answer || "";
        }
        
        console.log("Prepared question data:", questionData);
        
        // Insert the question - remove any temporary ID properties that might cause issues
        const cleanQuestionData = { ...questionData };
        // Make sure we're not sending any temporary ID to the database
        if (q.id && q.id.toString().startsWith('temp_')) {
          console.log(`Removing temporary ID ${q.id} before insertion`);
        }
        
        console.log("Final question data for insertion:", cleanQuestionData);
        
        const { data: insertedQuestion, error: questionError } = await supabase
          .from("questions")
          .insert([cleanQuestionData])
          .select()
          .single();
        
        if (questionError) {
          console.error(`Error inserting question ${i + 1}:`, questionError);
          throw questionError;
        }
        
        console.log(`Question ${i + 1} inserted successfully:`, insertedQuestion);
        
        // IMMEDIATE VERIFICATION: Check if question actually exists in database
        console.log(`Starting verification for question ID: ${insertedQuestion.id}`);
        
        try {
          const { data: verifyQuestion, error: verifyError } = await supabase
            .from("questions")
            .select("*")
            .eq("id", insertedQuestion.id)
            .single();
          
          console.log("Verification query result:", { data: verifyQuestion, error: verifyError });
          
          if (verifyError || !verifyQuestion) {
            console.error(`VERIFICATION FAILED: Question ${insertedQuestion.id} not found in database!`);
            console.error("Verify error:", verifyError);
            
            // Try to query all questions for this assessment to see what's there
            const { data: allQuestions, error: allError } = await supabase
              .from("questions")
              .select("*")
              .eq("assessmentId", numericAssessmentId);
            
            console.log("All questions in assessment:", allQuestions);
            console.log("All questions query error:", allError);
            
            throw new Error(`Question insertion failed verification. ID ${insertedQuestion.id} not found in database.`);
          }
          
          console.log(`VERIFICATION SUCCESS: Question ${insertedQuestion.id} confirmed in database:`, verifyQuestion);
          insertedQuestions.push(insertedQuestion);
          
        } catch (verifyErr) {
          console.error("Verification process failed:", verifyErr);
          throw verifyErr;
        }
        
        // Insert options for multiple choice questions
        if (q.type === QUESTION_TYPES.MULTIPLE_CHOICE && q.options && q.options.length > 0) {
          console.log(`Inserting options for question ${insertedQuestion.id}`);
          
          const optionsToInsert = q.options
            .filter(opt => opt && opt.trim())
            .map(opt => ({
              question_id: insertedQuestion.id,
              assessment_id: numericAssessmentId,
              option_text: opt.trim()
            }));
          
          console.log("Options to insert:", optionsToInsert);
          
          if (optionsToInsert.length > 0) {
            const { error: optionError } = await supabase
              .from("question_option")
              .insert(optionsToInsert);
            
            if (optionError) {
              console.error(`Error inserting options for question ${insertedQuestion.id}:`, optionError);
              throw optionError;
            }
            
            console.log(`Options inserted successfully for question ${insertedQuestion.id}`);
          }
        }
      }
      
      console.log("=== saveNewQuestions COMPLETED SUCCESSFULLY ===");
      console.log("Total questions inserted:", insertedQuestions.length);
      return { success: true, insertedQuestions };
      
    } catch (error) {
      console.error("=== ERROR in saveNewQuestions ===");
      console.error("Error details:", error);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
      toast.error(`Failed to save new questions: ${error.message || 'Unknown error'}`);
      return { success: false, error };
    }
  }

  static async updateExistingQuestions(assessmentId, existingQuestions) {
    try {
      console.log("=== STARTING updateExistingQuestions ===");
      console.log("Assessment ID:", assessmentId, typeof assessmentId);
      console.log("Existing questions count:", existingQuestions.length);
      
      if (existingQuestions.length === 0) {
        console.log("No existing questions to update");
        return { success: true, updatedQuestions: [] };
      }

      // Validate assessmentId
      const numericAssessmentId = parseInt(assessmentId);
      if (isNaN(numericAssessmentId)) {
        throw new Error(`Invalid assessmentId: ${assessmentId}`);
      }

      // Process each question individually for better error tracking
      const updatedQuestions = [];
      
      for (let i = 0; i < existingQuestions.length; i++) {
        const question = existingQuestions[i];
        console.log(`\n--- Processing existing question ${i + 1} (ID: ${question.id}) ---`);
        
        // Validate question data
        if (!question.id) {
          console.error(`Question at index ${i} has no ID, skipping`);
          continue;
        }
        
        if (!question.question_text || question.question_text.trim() === "") {
          console.warn(`Question ID ${question.id} has empty text, setting default text`);
          question.question_text = "Question text";
        }
        
        // Prepare question data with proper validation
        const questionData = {
          assessmentId: numericAssessmentId,
          question_text: question.question_text || "",
          type: question.type || QUESTION_TYPES.MULTIPLE_CHOICE,
          points: parseInt(question.points) || 1,
          "updatedAt": new Date().toISOString(), // Match the column name in the database schema
        };
        
        // Set answer based on question type with validation
        if (question.type === QUESTION_TYPES.MULTIPLE_CHOICE) {
          // Validate options and answerIndex
          const hasValidOptions = Array.isArray(question.options) && question.options.length > 0;
          const hasValidAnswerIndex = typeof question.answerIndex === "number" && 
                                     hasValidOptions && 
                                     question.answerIndex >= 0 && 
                                     question.answerIndex < question.options.length;
          
          questionData.answer = hasValidAnswerIndex ? question.options[question.answerIndex] : "";
          questionData.answer_index = hasValidAnswerIndex ? question.answerIndex : 0;
          
          if (!hasValidOptions) {
            console.warn(`Multiple choice question ${question.id} has no valid options`);
          }
          if (!hasValidAnswerIndex) {
            console.warn(`Multiple choice question ${question.id} has invalid answer index`);
          }
        } else if (question.type === QUESTION_TYPES.TRUE_FALSE) {
          // For True/False, ensure answer is either "True" or "False"
          questionData.answer = question.answer === "True" || question.answer === "False" ? 
                               question.answer : "True";
          questionData.answer_index = null;
        } else {
          // For Identification
          questionData.answer = question.answer || "";
          questionData.answer_index = null;
        }
        
        console.log("Prepared question data for update:", questionData);
        
        // Update the question
        const { data: updatedQuestion, error: updateQuestionError } = await supabase
          .from("questions")
          .update(questionData)
          .eq("id", question.id)
          .select()
          .single();
        
        if (updateQuestionError) {
          console.error(`Error updating question ${question.id}:`, updateQuestionError);
          throw updateQuestionError;
        }
        
        console.log(`Question ${question.id} updated successfully:`, updatedQuestion);
        updatedQuestions.push(updatedQuestion);
        
        // Handle options for existing multiple choice questions
        if (question.type === QUESTION_TYPES.MULTIPLE_CHOICE) {
          console.log(`Managing options for multiple choice question ${question.id}`);
          
          // Delete existing options
          const { error: deleteOptionsError } = await supabase
            .from("question_option")
            .delete()
            .eq("question_id", question.id);

          if (deleteOptionsError) {
            console.error(`Error deleting options for question ${question.id}:`, deleteOptionsError);
            throw deleteOptionsError;
          }
          
          console.log(`Existing options deleted for question ${question.id}`);

          // Insert new options with validation
          if (Array.isArray(question.options) && question.options.length > 0) {
            const optionsToInsert = question.options
              .filter((opt) => opt && opt.trim())
              .map((opt) => ({
                question_id: question.id,
                assessment_id: numericAssessmentId,
                option_text: opt.trim(),
              }));

            if (optionsToInsert.length > 0) {
              console.log(`Inserting ${optionsToInsert.length} options for question ${question.id}`);
              
              const { data: insertedOptions, error: optionError } = await supabase
                .from("question_option")
                .insert(optionsToInsert)
                .select();

              if (optionError) {
                console.error(`Error inserting options for question ${question.id}:`, optionError);
                throw optionError;
              }
              
              console.log(`${insertedOptions.length} options inserted for question ${question.id}`);
            } else {
              console.warn(`No valid options to insert for question ${question.id}`);
            }
          } else {
            console.warn(`No options array for multiple choice question ${question.id}`);
          }
        }
      }

      console.log("=== updateExistingQuestions COMPLETED SUCCESSFULLY ===");
      console.log("Total questions updated:", updatedQuestions.length);
      return { success: true, updatedQuestions };
    } catch (error) {
      console.error("=== ERROR in updateExistingQuestions ===");
      console.error("Error details:", error);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
      toast.error(`Failed to update questions: ${error.message}`);
      return { success: false, error };
    }
  }

  static async deleteRemovedQuestions(assessmentId, currentQuestionIds) {
    try {
      console.log("=== STARTING deleteRemovedQuestions ===");
      console.log("Assessment ID:", assessmentId, typeof assessmentId);
      console.log("Current question IDs:", currentQuestionIds);
      
      // If there are no current question IDs, we're likely just adding new questions
      // so we should skip the deletion process to avoid false "removed" notifications
      if (!currentQuestionIds || currentQuestionIds.length === 0) {
        console.log("No current question IDs provided, skipping deletion process");
        return { success: true, deletedCount: 0, deletedQuestions: [] };
      }
      
      // Return early with no deletions if we're just adding new questions
      // This is a safety check to prevent false deletion notifications
      if (currentQuestionIds.some(id => typeof id === 'string' && id.toString().startsWith('temp_'))) {
        console.log("Detected temporary IDs in currentQuestionIds, likely adding new questions only");
        return { success: true, deletedCount: 0, deletedQuestions: [] };
      }
      
      // If currentQuestionIds is empty but we're calling this method,
      // it's likely we're adding new questions alongside existing ones
      // So we should return early to prevent false deletion notifications
      if (currentQuestionIds.length === 0) {
        console.log("Empty currentQuestionIds provided, likely adding new questions alongside existing ones");
        return { success: true, deletedCount: 0, deletedQuestions: [] };
      }
      
      // Validate assessmentId
      const numericAssessmentId = parseInt(assessmentId);
      if (isNaN(numericAssessmentId)) {
        throw new Error(`Invalid assessmentId: ${assessmentId}`);
      }
      
      // Validate currentQuestionIds
      if (!Array.isArray(currentQuestionIds)) {
        console.warn("currentQuestionIds is not an array, converting to empty array");
        currentQuestionIds = [];
      }
      
      // Ensure all IDs are numbers
      const validQuestionIds = currentQuestionIds
        .filter(id => id !== null && id !== undefined)
        .map(id => typeof id === 'number' ? id : parseInt(id))
        .filter(id => !isNaN(id));
      
      console.log("Valid question IDs after processing:", validQuestionIds);

      // Fetch all current questions from the database
      const { data: currentDbQuestions, error: fetchError } = await supabase
        .from("questions")
        .select("*")
        .eq("assessmentId", numericAssessmentId);

      if (fetchError) {
        console.error("Error fetching current questions:", fetchError);
        throw fetchError;
      }
      
      if (!currentDbQuestions || currentDbQuestions.length === 0) {
        console.log("No questions found in database for this assessment");
        return { success: true, deletedCount: 0 };
      }
      
      console.log(`Found ${currentDbQuestions.length} questions in database`);

      // Find questions that were deleted in the UI
      // Only consider questions that exist in the database but not in our current valid IDs list
      // If validQuestionIds is empty, we're likely just adding new questions, so don't delete anything
      const questionsToDelete = validQuestionIds.length > 0 ? 
        currentDbQuestions.filter((q) => !validQuestionIds.includes(q.id)) : 
        [];
      
      console.log("Questions to delete:", questionsToDelete.map(q => q.id));
      
      // Additional safety check: if we're trying to delete ALL questions, it's likely an error
      if (questionsToDelete.length > 0 && questionsToDelete.length === currentDbQuestions.length) {
        console.warn("Attempting to delete ALL questions - this might be unintended. Aborting deletion.");
        return { success: true, deletedCount: 0, deletedQuestions: [] };
      }
      
      // Safety check: if we have no valid question IDs but have database questions,
      // we're likely just adding new questions, so don't delete anything
      if (validQuestionIds.length === 0 && currentDbQuestions.length > 0) {
        console.log("No valid question IDs provided but database has questions - likely adding new questions only");
        return { success: true, deletedCount: 0, deletedQuestions: [] };
      }
      
      console.log(`Identified ${questionsToDelete.length} questions to delete`);
      
      if (questionsToDelete.length === 0) {
        console.log("No questions to delete");
        return { success: true, deletedCount: 0 };
      }

      // Delete questions that were removed in the UI
      const deletedQuestions = [];
      for (const questionToDelete of questionsToDelete) {
        console.log(`Deleting question ID: ${questionToDelete.id}`);
        
        // First delete associated options for multiple choice questions
        if (questionToDelete.type === QUESTION_TYPES.MULTIPLE_CHOICE) {
          const { error: deleteOptionsError } = await supabase
            .from("question_option")
            .delete()
            .eq("question_id", questionToDelete.id);

          if (deleteOptionsError) {
            console.error(`Error deleting options for question ${questionToDelete.id}:`, deleteOptionsError);
            // Continue with question deletion even if options deletion fails
          } else {
            console.log(`Options deleted for question ${questionToDelete.id}`);
          }
        }
        
        // Now delete the question
        const { data: deletedQuestion, error: deleteError } = await supabase
          .from("questions")
          .delete()
          .eq("id", questionToDelete.id)
          .select()
          .single();

        if (deleteError) {
          console.error(`Error deleting question ${questionToDelete.id}:`, deleteError);
          throw deleteError;
        }
        
        console.log(`Question ${questionToDelete.id} deleted successfully`);
        deletedQuestions.push(deletedQuestion);
      }

      console.log("=== deleteRemovedQuestions COMPLETED SUCCESSFULLY ===");
      console.log("Total questions deleted:", deletedQuestions.length);
      return { success: true, deletedCount: deletedQuestions.length, deletedQuestions };
    } catch (error) {
      console.error("=== ERROR in deleteRemovedQuestions ===");
      console.error("Error details:", error);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
      toast.error(`Failed to delete questions: ${error.message}`);
      return { success: false, error };
    }
  }

  static async refreshQuestionsFromDatabase(assessmentId) {
    try {
      console.log("=== STARTING refreshQuestionsFromDatabase ===");
      console.log("Assessment ID:", assessmentId, typeof assessmentId);
      
      // Validate assessmentId
      const numericAssessmentId = parseInt(assessmentId);
      if (isNaN(numericAssessmentId)) {
        throw new Error(`Invalid assessmentId: ${assessmentId}`);
      }
      
      // Fetch questions from database
      const { data: refreshedQuestions, error: fetchError } = await supabase
        .from("questions")
        .select("*")
        .eq("assessmentId", numericAssessmentId)
        .order("id", { ascending: true });

      if (fetchError) {
        console.error("Error fetching questions:", fetchError);
        throw fetchError;
      }
      
      if (!refreshedQuestions || refreshedQuestions.length === 0) {
        console.log("No questions found for this assessment");
        return { success: true, questions: [] };
      }
      
      console.log(`Found ${refreshedQuestions.length} questions to process`);

      // Process refreshed questions to ensure proper field mapping
      const processedRefreshedQuestions = await Promise.all(
        refreshedQuestions.map(async (question, index) => {
          console.log(`Processing question ${index + 1} (ID: ${question.id})`);
          
          try {
            // Ensure basic question properties are valid
            const processedQuestion = {
              ...question,
              question_text: question.question_text || "",
              type: question.type || QUESTION_TYPES.MULTIPLE_CHOICE,
              points: parseInt(question.points) || 1,
              options: [],
              answerIndex: undefined,
              isNew: false // Explicitly mark as not new since it's from the database
            };
            
            // Process based on question type
            if (question.type === QUESTION_TYPES.MULTIPLE_CHOICE) {
              console.log(`Fetching options for multiple choice question ${question.id}`);
              
              const { data: optionData, error: optionError } = await supabase
                .from("question_option")
                .select("*")
                .eq("question_id", question.id)
                .order("id", { ascending: true });

              if (optionError) {
                console.error(`Error fetching options for question ${question.id}:`, optionError);
                processedQuestion.options = [];
                processedQuestion.answerIndex = undefined;
              } else if (!optionData || optionData.length === 0) {
                console.warn(`No options found for multiple choice question ${question.id}`);
                processedQuestion.options = [];
                processedQuestion.answerIndex = undefined;
              } else {
                console.log(`Found ${optionData.length} options for question ${question.id}`);
                
                // Map option data to option text array
                const options = optionData.map(opt => opt.option_text);
                
                // Find answer index based on the answer text
                let answerIndex = -1;
                if (question.answer) {
                  answerIndex = options.findIndex(opt => opt === question.answer);
                  if (answerIndex === -1) {
                    console.warn(`Answer "${question.answer}" not found in options for question ${question.id}`);
                  }
                }
                
                processedQuestion.options = options;
                processedQuestion.answerIndex = answerIndex >= 0 ? answerIndex : 0;
              }
            } else if (question.type === QUESTION_TYPES.TRUE_FALSE) {
              // For True/False questions
              processedQuestion.answer = question.answer === "True" || question.answer === "False" ? 
                                        question.answer : "True";
            } else {
              // For Identification questions
              processedQuestion.answer = question.answer || "";
            }
            
            return processedQuestion;
          } catch (processingError) {
            console.error(`Error processing question ${question.id}:`, processingError);
            // Return the original question with minimal processing to avoid breaking the UI
            return {
              ...question,
              question_text: question.question_text || "",
              options: [],
              answerIndex: undefined
            };
          }
        })
      );

      console.log("=== refreshQuestionsFromDatabase COMPLETED SUCCESSFULLY ===");
      console.log("Total questions processed:", processedRefreshedQuestions.length);
      return { success: true, questions: processedRefreshedQuestions };
    } catch (error) {
      console.error("=== ERROR in refreshQuestionsFromDatabase ===");
      console.error("Error details:", error);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
      toast.error(`Failed to refresh questions: ${error.message}`);
      return { success: false, error };
    }
  }
}

export default QuestionSaver;
