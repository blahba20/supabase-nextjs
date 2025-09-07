import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, XIcon } from "lucide-react";

const QUESTION_TYPES = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True or False",
  IDENTIFICATION: "Identification",
};

const QuestionItem = ({ 
  question, 
  index, 
  onQuestionChange, 
  onOptionChange, 
  onAddOption, 
  onRemoveOption, 
  onRemoveQuestion 
}) => {
  return (
    <div className="px-8 pt-4.5 relative bg-white shadow-sm rounded-bl-xl rounded-br-xl rounded-tr-xl rounded-tl-lg overflow-hidden border border-gray-300">
      <div className="absolute -top-0 left-0 z-10">
        <div className="relative bg-[#27568b] text-white text-shadow-lg font-medium px-4 py-1.5 rounded-br-xl border-b-[1px] border-r-[1px] border-gray-300 shadow-sm">
          {question.type}
          <div className="absolute -top-[16px] left-0 w-4 h-4 rounded-bl-lg shadow-[-6px_6px_#27568b] bg-transparent"></div>
          <div className="absolute -top-[28px] left-2 w-4 h-5 rounded-bl-md shadow-[-6px_6px_#d1d5db] bg-transparent"></div>
        </div>
      </div>

      <button
        onClick={() => onRemoveQuestion(question.id)}
        className="cursor-pointer absolute top-2 right-3"
      >
        <div className="bg-red-50 hover:bg-red-100 text-red-600 transition duration-300 rounded-[50%] p-1 border">
          <XIcon size={20} />
        </div>
      </button>

      <div className="grid grid-cols-4 items-center gap-4 mt-10">
        <div className="col-span-2">
          <Label className="font-semibold tracking-tight mb-3">
            {index + 1}. Question
          </Label>
          <Input
            type="text"
            name="question"
            className="bg-[#f5f5f5] border border-gray-300"
            value={question.question_text || ""}
            onChange={(e) =>
              onQuestionChange(question.id, "question_text", e.target.value)
            }
            placeholder="Enter your question here..."
          />
        </div>
        <div className="col-span-1">
          <Label className="font-semibold tracking-tight mb-3">Points</Label>
          <Input
            type="number"
            min="1"
            className="bg-[#f5f5f5] border border-gray-300"
            value={
              question.points === undefined || question.points === null
                ? ""
                : question.points
            }
            onChange={(e) => {
              const value = e.target.value;
              onQuestionChange(
                question.id,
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
            value={question.type}
            onValueChange={(value) => onQuestionChange(question.id, "type", value)}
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
        {question.type === QUESTION_TYPES.MULTIPLE_CHOICE && (
          <>
            <div className="space-y-2.5">
              <Label className="font-semibold tracking-tight mb-3">
                Options (select the correct one):
              </Label>
              {question.options &&
                question.options.map((opt, i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-2 p-2 rounded-md ${
                      question.answerIndex === i
                        ? "bg-[#00bd66]/90 border-2 border-[#222222]/15 w-full"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name={`correct-${question.id}`}
                      checked={question.answerIndex === i}
                      onChange={() =>
                        onQuestionChange(question.id, "answerIndex", i)
                      }
                      className="accent-[#21446b]"
                    />

                    <span
                      className={`font-semibold w-5 text-[#21446b] ${
                        question.answerIndex === i && "text-white"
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
                        onOptionChange(question.id, i, e.target.value)
                      }
                    />
                    <button
                      className={`text-red-600 cursor-pointer ${
                        question.answerIndex === i && "text-red-50"
                      }`}
                      onClick={() => onRemoveOption(question.id, i)}
                      disabled={question.options.length <= 1}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              <Button
                type="button"
                variant="outline"
                className="w-full bg-gray-50 hover:bg-gray-100 border border-gray-300 text-gray-700 hover:text-gray-900"
                onClick={(e) => onAddOption(question.id, e)}
              >
                + Add Option
              </Button>
            </div>
          </>
        )}
      </div>

      {/* True/False Section */}
      <div className="col-span-4 mt-4">
        {question.type === QUESTION_TYPES.TRUE_FALSE && (
          <div>
            <Label className="font-semibold tracking-tight mb-3">
              Select the correct answer (True or False)
            </Label>
            <Select
              value={question.answer}
              onValueChange={(value) =>
                onQuestionChange(question.id, "answer", value)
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
        {question.type === QUESTION_TYPES.IDENTIFICATION && (
          <div>
            <Label className="font-semibold tracking-tight mb-3">Answer:</Label>
            <Input
              type="text"
              name="answer"
              className="bg-[#f5f5f5] border-2 border-[#222222]/15"
              value={question.answer || ""}
              onChange={(e) =>
                onQuestionChange(question.id, "answer", e.target.value)
              }
              placeholder="Enter the correct answer"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionItem;
