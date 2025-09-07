"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, XIcon, Columns3Cog } from "lucide-react";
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
import { useState } from "react";

const QUESTION_TYPES = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True or False",
  IDENTIFICATION: "Identification",
};

export default function Assessment({ questions, setQuestions }) {
  const [open, setOpen] = useState(false);

  const handleAddQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        id: Date.now(),
        type: QUESTION_TYPES.MULTIPLE_CHOICE,
        question: "",
        options: ["", "", ""],
        answer: "",
        points: 1,
      },
    ]);
  };

  const handleSaveDraft = () => {
    // Find the form and trigger submit with draft flag
    const form = document.querySelector("form");
    if (form) {
      // Add a hidden input to indicate this is a draft save
      const draftInput = document.createElement("input");
      draftInput.type = "hidden";
      draftInput.name = "isDraft";
      draftInput.value = "true";
      form.appendChild(draftInput);

      // Submit the form
      form.requestSubmit();
    }
  };

  const handleRemoveQuestion = (id) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const handleClearAll = () => {
    setQuestions([]);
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
            updatedQuestion.options = q.options.length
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

  const handleDialog = (e) => {
    e.preventDefault();
    setOpen(false);
  };

  return (
    <div>
      <div className="py-3 px-4 bg-[#27568b] shadow-md rounded-md relative overflow-hidden my-4">
        <div className="absolute w-full bg-zinc-800/40 top-0 h-2 blur-md left-0 z-0"></div>
        <div className="absolute w-full bg-zinc-800/40 bottom-0 h-2 blur-md left-0 z-0"></div>
        <div className="inline-flex items-center gap-2 text-white text-shadow-lg">
          <Columns3Cog className="size-5" />
          <h2 className="text-xl font-bold tracking-tighter">
            Question Configuration
          </h2>
        </div>
      </div>
      <div className="space-y-4">
        {questions.map((q, idx) => (
          <div key={q.id}>
            {/* Question Type and Question Text */}
            <div
              className="px-8 pt-4.5 relative bg-white shadow-sm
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

              <button
                onClick={() => handleRemoveQuestion(q.id)}
                className="cursor-pointer absolute top-2 right-3"
              >
                <div className="bg-red-50 hover:bg-red-100 text-red-600 transition duration-300 rounded-[50%] p-1 border">
                  <XIcon size={20} />
                </div>
              </button>

              <div className="grid grid-cols-4 items-center gap-4 mt-10">
                <div className="col-span-2">
                  <Label className="font-semibold tracking-tight mb-3">
                    {idx + 1}. Question
                  </Label>
                  <Input
                    type="text"
                    name="question"
                    className="bg-[#f5f5f5] border border-gray-300"
                    value={q.question}
                    onChange={(e) =>
                      handleQuestionChange(q.id, "question", e.target.value)
                    }
                    placeholder="Enter your question here..."
                  />
                </div>
                <div className="col-span-1">
                  <Label className="font-semibold tracking-tight mb-3">
                    Points
                  </Label>
                  <Input
                    type="number"
                    min="1"
                    className="bg-[#f5f5f5] border border-gray-300"
                    value={
                      q.points === undefined || q.points === null
                        ? ""
                        : q.points
                    }
                    onChange={(e) => {
                      const value = e.target.value;
                      handleQuestionChange(
                        q.id,
                        "points",
                        value === "" ? "" : parseInt(value, 10)
                      );
                    }}
                    required
                  />
                </div>
                <div className="col-span-1">
                  <Label className="font-semibold tracking-tight mb-3">
                    Select Question Type
                  </Label>
                  <Select
                    value={q.type}
                    onValueChange={(value) =>
                      handleQuestionChange(q.id, "type", value)
                    }
                  >
                    <SelectTrigger className="w-full bg-[#f5f5f5] border border-gray-300 cursor-pointer">
                      <SelectValue placeholder="Select Question Type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white shadow-sm border border-gray-300">
                      <SelectItem value={QUESTION_TYPES.MULTIPLE_CHOICE}>
                        Multiple Choice
                      </SelectItem>
                      <SelectItem value={QUESTION_TYPES.TRUE_FALSE}>
                        True or False
                      </SelectItem>
                      <SelectItem value={QUESTION_TYPES.IDENTIFICATION}>
                        Identification
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Multiple Choice Section */}
              <div className="col-span-4 mt-4">
                {q.type === QUESTION_TYPES.MULTIPLE_CHOICE && (
                  <>
                    <div className="space-y-2.5">
                      <Label className="font-semibold tracking-tight mb-3">
                        Options (select the correct one):
                      </Label>
                      {q.options.map((opt, i) => (
                        <div
                          key={i}
                          className={`flex items-center gap-2 p-2 rounded-md ${
                            q.answerIndex === i
                              ? "bg-[#00bd66]/90 border-2 border-[#222222]/15 w-full"
                              : ""
                          }`}
                        >
                          <input
                            type="radio"
                            name={`correct-${q.id}`}
                            checked={q.answerIndex === i}
                            onChange={() =>
                              handleQuestionChange(q.id, "answerIndex", i)
                            }
                            className="accent-[#21446b]"
                          />

                          {/* Option label (A, B, C...) */}
                          <span
                            className={`font-semibold w-5 text-[#21446b] ${
                              q.answerIndex === i && "text-white"
                            }`}
                          >
                            {String.fromCharCode(65 + i)}.
                          </span>

                          <Input
                            type="text"
                            className="bg-[#f5f5f5] border border-gray-300 w-full"
                            placeholder={`Option ${i + 1}`}
                            value={opt}
                            onChange={(e) =>
                              handleOptionChange(q.id, i, e.target.value)
                            }
                          />
                          <button
                            className={`text-red-600 cursor-pointer ${
                              q.answerIndex === i && "text-red-50"
                            }`}
                            onClick={() => handleRemoveOption(q.id, i)}
                            disabled={q.options.length <= 1}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        aria-label="Add option"
                        className="plusButton shadow-sm inline-flex items-center justify-center bg-[#27568b] text-white hover:bg-[#1e3f66] rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#27568b]"
                        onClick={(e) => handleAddOption(q.id, e)}
                      >
                        <svg
                          className="plusIcon"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          width="20"
                          height="20"
                          aria-hidden="true"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* True/False Section */}
              <div className="col-span-4 mt-4">
                {q.type === QUESTION_TYPES.TRUE_FALSE && (
                  <div>
                    <Label className="font-semibold tracking-tight mb-3">
                      Select the correct answer(True or False)
                    </Label>
                    <Select
                      value={q.answer}
                      onValueChange={(value) =>
                        handleQuestionChange(q.id, "answer", value)
                      }
                    >
                      <SelectTrigger className="w-full bg-[#f5f5f5] border border-gray-300 cursor-pointer">
                        <SelectValue placeholder="Select Answer" />
                      </SelectTrigger>
                      <SelectContent className="bg-white shadow-sm border border-gray-300">
                        <SelectItem value="True">True</SelectItem>
                        <SelectItem value="False">False</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              {/* Identification Section */}
              <div className="col-span-4 my-4">
                {q.type === QUESTION_TYPES.IDENTIFICATION && (
                  <div>
                    <Label className="font-semibold tracking-tight mb-3">
                      Answer:
                    </Label>
                    <Input
                      type="text"
                      name="answer"
                      className="bg-[#f5f5f5] border-2 border-[#222222]/15"
                      value={q.answer}
                      onChange={(e) =>
                        handleQuestionChange(q.id, "answer", e.target.value)
                      }
                      placeholder="Enter the correct answer"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      {questions.length > 0 && (
        <div className="mt-6 flex gap-2 justify-end">
          <button
            type="button"
            onClick={handleClearAll}
            className="px-6 rounded-lg text-white font-semibold transition-colors duration-300 shadow-sm py-[9px] cursor-pointer bg-red-500 hover:bg-red-700"
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={handleAddQuestion}
            className="px-6 rounded-lg text-white font-semibold transition-colors duration-300 shadow-sm py-[9px] cursor-pointer bg-[#27568b] hover:bg-[#1e3f66]"
          >
            Add Question
          </button>
          <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                className="px-6 rounded-lg text-white font-semibold transition-colors duration-300 shadow-sm py-[9px] cursor-pointer bg-[#27568b] hover:bg-[#1e3f66]"
              >
                Save as Draft
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-none shadow-sm w-full transition duration-300 px-8 py-6">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-xl">
                  Save assessment as draft?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This will save your assessment as a draft. You can preview and
                  edit it later before publishing it to students.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex items-center">
                <button
                  onClick={handleDialog}
                  type="button"
                  className="px-6 rounded-md font-semibold transition-colors duration-300 py-[9px] text-sm cursor-pointer border-none hover:bg-[#fcfcfc]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="px-6 rounded-md text-white font-semibold transition-colors duration-300 shadow-sm py-[9px] text-sm cursor-pointer bg-[#27568b] hover:bg-[#1e3f66]"
                >
                  Save Draft
                </button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>
  );
}
