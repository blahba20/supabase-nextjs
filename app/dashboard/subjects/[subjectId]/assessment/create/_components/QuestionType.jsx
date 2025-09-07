import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";

const QuestionTypes = ({ setQuestions, setQuestionType }) => {
  const QUESTION_TYPES = {
    MULTIPLE_CHOICE: "Multiple Choice",
    TRUE_FALSE: "True or False",
    IDENTIFICATION: "Identification",
  };

  const [questionCounts, setQuestionCounts] = useState({
    multipleChoice: 0,
    trueFalse: 0,
    identification: 0,
  });

  // Generated Question Type
  useEffect(() => {
    const newQuestions = [];
    let idCounter = 0;

    for (let i = 0; i < questionCounts.multipleChoice; i++) {
      newQuestions.push({
        id: `mc-${Date.now()}-${idCounter++}`,
        type: QUESTION_TYPES.MULTIPLE_CHOICE,
        question: "",
        options: ["", "", ""],
        answer: "",
      });
    }

    for (let i = 0; i < questionCounts.trueFalse; i++) {
      newQuestions.push({
        id: `tf-${Date.now()}-${idCounter++}`,
        type: QUESTION_TYPES.TRUE_FALSE,
        question: "",
        options: [],
        answer: "",
      });
    }

    for (let i = 0; i < questionCounts.identification; i++) {
      newQuestions.push({
        id: `id-${Date.now()}-${idCounter++}`,
        type: QUESTION_TYPES.IDENTIFICATION,
        question: "",
        options: [],
        answer: "",
      });
    }

    setQuestions(newQuestions);
  }, [questionCounts, setQuestions]);

  useEffect(() => {
    const newQuestions = [];
    let idCounter = 0;

    for (let i = 0; i < questionCounts.multipleChoice; i++) {
      newQuestions.push({
        id: `mc-${Date.now()}-${idCounter++}`,
        type: QUESTION_TYPES.MULTIPLE_CHOICE,
        question: "",
        options: ["", "", ""],
        answer: "",
      });
    }

    for (let i = 0; i < questionCounts.trueFalse; i++) {
      newQuestions.push({
        id: `tf-${Date.now()}-${idCounter++}`,
        type: QUESTION_TYPES.TRUE_FALSE,
        question: "",
        options: [],
        answer: "",
      });
    }

    for (let i = 0; i < questionCounts.identification; i++) {
      newQuestions.push({
        id: `id-${Date.now()}-${idCounter++}`,
        type: QUESTION_TYPES.IDENTIFICATION,
        question: "",
        options: [],
        answer: "",
      });
    }

    setQuestions(newQuestions);

    // Determine the question type based on counts
    const activeTypes = [
      questionCounts.multipleChoice > 0,
      questionCounts.trueFalse > 0,
      questionCounts.identification > 0,
    ].filter(Boolean).length;

    if (activeTypes === 1) {
      if (questionCounts.multipleChoice > 0)
        setQuestionType(QUESTION_TYPES.MULTIPLE_CHOICE);
      else if (questionCounts.trueFalse > 0)
        setQuestionType(QUESTION_TYPES.TRUE_FALSE);
      else if (questionCounts.identification > 0)
        setQuestionType(QUESTION_TYPES.IDENTIFICATION);
    } else if (activeTypes > 1) {
      setQuestionType("Mixed Format");
    } else {
      setQuestionType(""); // No questions
    }
  }, [questionCounts, setQuestions, setQuestionType]);

  return (
    <>
      <div className="mt-4">
        <div className="py-2 w-full bg-[#e6eef8] flex justify-between items-center px-24 uppercase tracking-tight text-[#27568b] font-bold text-lg rounded-md text-center my-4">
          <span>Multiple Choice</span>
          <span>True or False</span>
          <span>Identification</span>
        </div>
        <div className="flex items-center gap-4">
          {/* Question Type */}
          <div className="grid w-full items-center gap-3">
            <Input
              className="bg-[#f5f5f5] border border-gray-300"
              type="number"
              min="0"
              placeholder="Ex. 5"
              value={questionCounts.multipleChoice}
              onChange={(e) =>
                setQuestionCounts((prev) => ({
                  ...prev,
                  multipleChoice: parseInt(e.target.value) || 0,
                }))
              }
            />
          </div>
          <div className="h-8 w-1 bg-[#dedede]"></div>
          <div className="grid w-full items-center gap-3">
            <Input
              className="bg-[#f5f5f5] border border-gray-300"
              type="number"
              min="0"
              placeholder="Ex. 5"
              value={questionCounts.trueFalse}
              onChange={(e) =>
                setQuestionCounts((prev) => ({
                  ...prev,
                  trueFalse: parseInt(e.target.value) || 0,
                }))
              }
            />
          </div>
          <div className="h-8 w-1 bg-[#dedede]"></div>
          <div className="grid w-full items-center gap-3">
            <Input
              className="bg-[#f5f5f5] border border-gray-300"
              type="number"
              min="0"
              placeholder="Ex. 5"
              value={questionCounts.identification}
              onChange={(e) =>
                setQuestionCounts((prev) => ({
                  ...prev,
                  identification: parseInt(e.target.value) || 0,
                }))
              }
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default QuestionTypes;
