"use client";
import React, { useCallback, useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { NotebookPen, Settings } from "lucide-react";
import dynamic from "next/dynamic";
import { supabase } from "@/utils/supabase/client";
const FormativeAssessment = dynamic(() => import("./FormativeAssessment"));
const TitleEditor = dynamic(() => import("./TitleEditor"), { ssr: false });
const Assessment = dynamic(() => import("../_components/Assessment"));
const AssessmentScore = dynamic(() => import("./TotalPoints"));
const AssessmentPublishedDate = dynamic(() => import("./PublishDate"));
import QuestionType from "./QuestionType";
import moment from "moment";
import toast from "react-hot-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";

const CreateAssessment = ({ subjectId }) => {
  const [user, setUser] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Fetch user with Supabase auth
  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      
      setUser(user);
      setIsLoaded(true);
    };

    fetchUser();
  }, []);
  const [title, setTitle] = useState("");
  const [instruction, setInstruction] = useState("");
  const [examType, setExamType] = useState("");
  const [questionType, setQuestionType] = useState("");
  const [assessmentType, setAssessmentType] = useState("");
  const [semesterType, setSemesterType] = useState("");
  const [itemLength, setItemLength] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [minutes, setMinutes] = useState(0);
  const [hours, setHours] = useState(0);
  const [publishDate, setPublishDate] = useState(null);
  const [publishTime, setPublishTime] = useState(null);

  const router = useRouter();

  const handleOnChange = (e) => {
    setForm((prev) => {
      return {
        ...prev,
        [e.target.name]: e.target.value,
      };
    });
  };

  const handleTitleOnChange = (value) => {
    setTitle(value);
  };

  const handleExamType = useCallback((value) => {
    setExamType(value);
  }, []);


  const handleQuestionType = useCallback((value) => {
    setQuestionType(value);
  }, []);

  const handleAssessmentType = useCallback((value) => {
    setAssessmentType(value);
  }, []);

  const handleSemesterType = useCallback((value) => {
    setSemesterType(value);
  }, []);

  const handleMinutes = useCallback((value) => {
    setMinutes(value);
  }, []);

  const handleHours = useCallback((value) => {
    setHours(value);
  }, []);

  // function to12HourFormat(timeStr) {
  //   if (!timeStr) return "";

  //   const [hour, minute] = timeStr.split(":");
  //   const h = parseInt(hour, 10);
  //   const period = h >= 12 ? "PM" : "AM";
  //   const hour12 = h % 12 || 12;

  //   return `${String(hour12).padStart(2, "0")}:${minute} ${period}`;
  // }

  const handlePublishDate = useCallback((value) => {
    setPublishDate(value);
  }, []);

  // Assessment Publisher
  useEffect(() => {
    const interval = setInterval(async () => {
      const now = new Date();
      const currentDay = now.toLocaleDateString("en-US", { weekday: "long" });
      const hours = String(now.getHours()).padStart(2, "0"); // 24-hour format
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const timeStr = `${hours}:${minutes}`; // Example: "17:56"

      console.log(`Current day/time: ${currentDay} ${timeStr}`);

      const { data: assessments, error } = await supabase
        .from("assessment")
        .select("*")
        .eq("is_published", false);

      if (error) {
        console.error("Error fetching assessments:", error.message);
        return;
      }

      assessments.forEach(async (assessment) => {
        console.log(
          `Publish day/time: ${assessment.published_day} ${assessment.published_time}`
        );

        if (
          assessment.published_day === currentDay &&
          assessment.published_time === timeStr
        ) {
          const { error: updateError } = await supabase
            .from("assessment")
            .update({ is_published: true })
            .eq("id", assessment.id);

          if (updateError) {
            console.error("Error publishing assessment:", updateError.message);
          } else {
            console.log(`✅ Published assessment: ${assessment.title}`);
          }
        } else {
          console.log(`⏳ Not yet time to publish: ${assessment.title}`);
        }
      });
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleAssessmentSubmit = async (e) => {
    e.preventDefault();

    // Check if this is a draft save
    const isDraft = e.target.querySelector('input[name="isDraft"]')?.value === 'true';

    const totalPoints = questions.reduce(
      (sum, q) => sum + (Number(q.points) || 0),
      0
    );

    // Validation for draft saves - require title and at least one filled question
    if (isDraft) {
      if (!title) {
        alert("Please provide a title to save as draft!");
        return;
      }
      
      const hasValidQuestion = questions.some(q => 
        q.question && q.question.trim() !== "" && q.points && q.points > 0
      );
      
      if (!hasValidQuestion) {
        alert("Please add at least one question with text and points to save as draft!");
        return;
      }
    }
    
    // For full saves, require all fields
    if (!isDraft && (
      !title ||
      !semesterType ||
      !examType ||
      !assessmentType ||
      hours < 0 ||
      minutes < 0 ||
      !publishDate ||
      !publishTime
    )) {
      alert("Please fill out all fields correctly!");
      return;
    }

    try {
      // 1. Create Assessment
      const { data: assessmentData, error: assessmentError } = await supabase
        .from("assessment")
        .insert({
          classId: subjectId,
          instructorId: user.id,
          title: title,
          instructions: instruction,
          course_components: assessmentType,
          exam_type: examType,
          semester_type: semesterType,
          duration_hours: hours,
          duration_minutes: minutes,
          question_type: questionType,
          publish_date: publishDate,
          published_time: publishTime,
          total_points: totalPoints,
          is_published: isDraft ? false : false,
          is_draft: isDraft ? true : false,
          createdAt: moment().format("YYYY/MM/DD"),
        })
        .select()
        .single();

      if (assessmentError) {
        console.error("Error creating assessment:", assessmentError.message);
        return;
      }

      const assessmentId = assessmentData.id;
      console.log("Assessment created with ID:", assessmentId);

      // 2. Create Questions
      const questionInserts = questions.map((q) => ({
        assessmentId: assessmentId,
        question_text: q.question,
        type: q.type,
        points: q.points,
        answer:
          q.type === "Multiple Choice"
            ? q.options[q.answerIndex] || ""
            : q.answer,
        answer_index:
          q.type === "Multiple Choice" && typeof q.answerIndex === "number"
            ? q.answerIndex
            : -1,
      }));

      const { data: questionData, error: questionError } = await supabase
        .from("questions")
        .insert(questionInserts)
        .select();

      if (questionError) {
        console.error("Error creating questions:", questionError.message);
        return;
      }

      // 3. Create Options for Multiple Choice
      const optionsToInsert = [];

      questions.forEach((q, qIndex) => {
        if (q.type === "Multiple Choice") {
          // Get the inserted question's ID from questionData
          const matchingQuestion = questionData.find(
            (qd) => qd.question_text === q.question
          );

          if (!matchingQuestion) {
            console.error(`Question ID not found for: ${q.question}`);
            return;
          }

          q.options.forEach((opt, i) => {
            optionsToInsert.push({
              question_id: matchingQuestion.id,
              assessment_id: assessmentId,
              option_text: opt,
            });
          });
        }
      });

      if (optionsToInsert.length > 0) {
        const { error: optionError } = await supabase
          .from("question_option")
          .insert(optionsToInsert);

        if (optionError) {
          console.error("Error creating options:", optionError.message);
          return;
        }
      }
      if (isDraft) {
        toast.success(
          "Assessment saved as draft. You can preview and edit it later.",
          {
            duration: 3000,
          }
        );
      } else {
        toast.success(
          "Assessment created successfully!",
          {
            duration: 3000,
          }
        );
      }
      router.replace(`/dashboard/subjects/${subjectId}/assessment`);
    } catch (error) {
      console.error("Unexpected error:", error.message);
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex gap-4">
        <Skeleton className="w-72 h-[95vh] bg-white shadow-sm rounded-l sticky top-4">
          <div className="p-4">
            <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-md"></Skeleton>
            <div className="flex flex-col gap-6 mt-14 mb-20">
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
              <Skeleton className="w-full h-8 bg-[#f5f5f5] rounded-full"></Skeleton>
            </div>
            <Skeleton className="w-full h-14 bg-[#f5f5f5] p-2">
              <Skeleton className="w-10 h-10 bg-white rounded-md"></Skeleton>
            </Skeleton>
          </div>
        </Skeleton>
        <div className="w-full space-y-4">
          <Skeleton className="h-8 w-52 bg-white rounded-full"></Skeleton>
          <Skeleton className="bg-white px-8 py-6 rounded-lg shadow-sm space-y-6">
            <Skeleton className="py-7.5 rounded-md"></Skeleton>
            <Skeleton className="py-5 rounded-md w-full bg-[#f5f5f5]"></Skeleton>
            <div className="flex gap-6">
              <Skeleton className="py-5 rounded-md w-full bg-[#f5f5f5]"></Skeleton>
              <Skeleton className="py-5 rounded-md w-full bg-[#f5f5f5]"></Skeleton>
            </div>
            <Skeleton className="py-5 rounded-md w-full bg-[#f5f5f5]"></Skeleton>
            <Skeleton className="py-6 rounded-md"></Skeleton>
            <Skeleton className="py-5 rounded-md w-full bg-[#f5f5f5]"></Skeleton>
            <div className="flex gap-6">
              <Skeleton className="py-5 rounded-md w-full bg-[#f5f5f5]"></Skeleton>
              <Skeleton className="py-5 rounded-md w-full bg-[#f5f5f5]"></Skeleton>
            </div>
            <div className="flex gap-6">
              <Skeleton className="py-5 rounded-md w-full bg-[#f5f5f5]"></Skeleton>
              <Skeleton className="py-5 rounded-md w-full bg-[#f5f5f5]"></Skeleton>
            </div>
            <Skeleton className="py-6 rounded-md"></Skeleton>
            <div className="flex gap-6">
              <Skeleton className="py-5 rounded-md w-full bg-[#f5f5f5]"></Skeleton>
              <Skeleton className="py-5 rounded-md w-full bg-[#f5f5f5]"></Skeleton>
              <Skeleton className="py-5 rounded-md w-full bg-[#f5f5f5]"></Skeleton>
            </div>
          </Skeleton>
          <Skeleton className="py-7.5 rounded-md bg-white"></Skeleton>
        </div>
      </div>
    );
  }

  return (
    <section>
      <h2 className="text-[1.8rem] font-semibold tracking-tighter mb-4">
        Create New Assessment
      </h2>
      <div className="w-full">
        <form onSubmit={handleAssessmentSubmit}>
          <div className="p-4 border-t-5 border-t-[#27568b] rounded-lg bg-white border border-gray-300 shadow-md">
            <div className="py-3 px-4 bg-[#27568b] shadow-md rounded-md mb-4 relative overflow-hidden">
              <div className="absolute w-full bg-zinc-800/40 top-0 h-2 blur-md left-0 z-0"></div>
              <div className="absolute w-full bg-zinc-800/40 bottom-0 h-2 blur-md left-0 z-0"></div>
              <div className="inline-flex items-center gap-2 text-white text-shadow-lg">
                <NotebookPen className="size-5" />
                <h2 className="text-xl font-bold tracking-tighter">
                  Title & Instructions
                </h2>
              </div>
            </div>
            <div>
              <Label className="text-base font-bold text-[#010d3e] block tracking-tight">
                Assessment Title
              </Label>
              <p className="text-sm text-gray-500 mb-2">
                Add a clear and concise title for this assessment. This will
                help students identify it easily.
              </p>
              <TitleEditor onChange={handleTitleOnChange} />
            </div>
            {/* <div className="mt-3 flex justify-end">
              <Popover>
                <PopoverTrigger>
                  <Settings
                    size={24}
                    className="text-gray-600 cursor-pointer"
                  />
                </PopoverTrigger>
                <PopoverContent className="bg-[#fafafa] border border-gray-300">
                  <h4 className="text-lg font-bold tracking-tighter">
                    Mechanics:
                  </h4>
                  <Separator className="bg-[#eeeeee] my-1.5" />
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-base" htmlFor="spelling">
                        No Special Character
                      </Label>
                      <Switch
                        id="spelling"
                        className="border border-[#222222]/15 shadow-sm transition duration-300 cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-base" htmlFor="uppercase">
                        Uppercase Only
                      </Label>
                      <Switch
                        id="uppercase"
                        className="border border-[#222222]/15 shadow-sm transition duration-300 cursor-pointer"
                      />
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div> */}
            <div className="mt-4">
              <Label
                htmlFor="instruction"
                className="text-base font-bold text-[#010d3e] block tracking-tight mb-2"
              >
                Instructions
              </Label>
              <Input
                className="bg-[#f5f5f5] border border-gray-300"
                type="text"
                id="instruction"
                name="instruction"
                onChange={(e) => setInstruction(e.target.value)}
                placeholder="Provide brief instructions or guidelines to help students understand how to complete the assessment. Keep it simple and clear."
              />
            </div>
            <FormativeAssessment
              itemLength={itemLength}
              setItemLength={setItemLength}
              handleOnChange={handleOnChange}
              setExamType={handleExamType}
              setQuestionType={handleQuestionType}
              setAssessmentType={handleAssessmentType}
              setSemesterType={handleSemesterType}
              minutes={minutes}
              setMinutes={handleMinutes}
              hours={hours}
              setHours={handleHours}
            />
            <AssessmentPublishedDate
              setPublishDate={handlePublishDate}
              setPublishTime={setPublishTime}
            />
            <QuestionType
              setQuestions={setQuestions}
              setQuestionType={handleQuestionType}
            />
            <AssessmentScore
              questions={questions}
              minutes={minutes}
              hours={hours}
            />
          </div>
          <Assessment questions={questions} setQuestions={setQuestions} />
        </form>
      </div>
    </section>
  );
};

export default CreateAssessment;
