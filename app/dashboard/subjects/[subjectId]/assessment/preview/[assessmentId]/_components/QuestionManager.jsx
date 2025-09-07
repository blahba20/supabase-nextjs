import React from "react";
import { Button } from "@/components/ui/button";
import QuestionItem from "./QuestionItem";

const QUESTION_TYPES = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True or False",
  IDENTIFICATION: "Identification",
};

const QuestionManager = ({ 
  questions, 
  setQuestions, 
  assessmentId,
  onQuestionChange,
  onOptionChange,
  onAddOption,
  onRemoveOption,
  onRemoveQuestion 
}) => {
  const handleAddQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        id: `temp_${Date.now()}`, // Use string prefix to clearly identify new questions
        type: QUESTION_TYPES.MULTIPLE_CHOICE,
        question_text: "",
        options: ["", "", ""],
        answer: "",
        points: 1,
        assessmentId: assessmentId,
        isNew: true, // Add explicit flag for new questions
        answerIndex: 0, // Default answer index
      },
    ]);
    console.log("Added new question with isNew=true flag");
  };

  return (
    <div className="mt-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">
          Questions ({questions.length})
        </h3>
        <Button
          onClick={handleAddQuestion}
          className="bg-[#27568b] hover:bg-[#1e3f66]"
        >
          Add Question
        </Button>
      </div>

      {questions.length > 0 ? (
        <div className="space-y-6">
          {questions.map((q, idx) => (
            <QuestionItem
              key={q.id}
              question={q}
              index={idx}
              onQuestionChange={onQuestionChange}
              onOptionChange={onOptionChange}
              onAddOption={onAddOption}
              onRemoveOption={onRemoveOption}
              onRemoveQuestion={onRemoveQuestion}
            />
          ))}
        </div>
      ) : (
        <div className="text-center p-6 bg-gray-50 rounded-md">
          <p className="text-gray-500">
            No questions added to this assessment yet. Click "Add Question" to
            get started.
          </p>
        </div>
      )}
    </div>
  );
};

export default QuestionManager;
