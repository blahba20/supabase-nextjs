import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AssessmentDetailsForm = ({ assessment, setAssessment }) => {
  return (
    <div className="mt-4">
      <h3 className="text-lg font-semibold mb-3">Assessment Details</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-md border border-gray-200">
        <div>
          <Label className="text-sm font-medium text-gray-500 mb-2">
            Exam Type:
          </Label>
          <Select
            value={assessment.exam_type || ""}
            onValueChange={(value) =>
              setAssessment({ ...assessment, exam_type: value })
            }
          >
            <SelectTrigger className="bg-white border border-gray-300">
              <SelectValue placeholder="Select exam type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Quiz">Quiz</SelectItem>
              <SelectItem value="Midterm">Midterm</SelectItem>
              <SelectItem value="Final">Final</SelectItem>
              <SelectItem value="Assignment">Assignment</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-sm font-medium text-gray-500 mb-2">Duration (Hours):</Label>
          <Input
            type="number"
            min="0"
            max="24"
            value={assessment.duration_hours || ""}
            onChange={(e) =>
              setAssessment({ ...assessment, duration_hours: parseInt(e.target.value) || 0 })
            }
            className="bg-white border border-gray-300"
          />
        </div>
        <div>
          <Label className="text-sm font-medium text-gray-500 mb-2">Duration (Minutes):</Label>
          <Input
            type="number"
            min="0"
            max="59"
            value={assessment.duration_minutes || ""}
            onChange={(e) =>
              setAssessment({ ...assessment, duration_minutes: parseInt(e.target.value) || 0 })
            }
            className="bg-white border border-gray-300"
          />
        </div>
        <div>
          <Label className="text-sm font-medium text-gray-500 mb-2">
            Total Points:
          </Label>
          <Input
            type="number"
            min="1"
            value={assessment.total_points || ""}
            readOnly
            disabled
            className="bg-gray-100 border border-gray-300 cursor-not-allowed"
          />
        </div>
        <div>
          <Label className="text-sm font-medium text-gray-500 mb-2">Semester:</Label>
          <Select
            value={assessment.semester_type || ""}
            onValueChange={(value) =>
              setAssessment({ ...assessment, semester_type: value })
            }
          >
            <SelectTrigger className="bg-white border border-gray-300">
              <SelectValue placeholder="Select semester" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1st Semester">1st Semester</SelectItem>
              <SelectItem value="2nd Semester">2nd Semester</SelectItem>
              <SelectItem value="Summer">Summer</SelectItem>
              <SelectItem value="First Semester">First Semester</SelectItem>
              <SelectItem value="Second Semester">Second Semester</SelectItem>
              <SelectItem value="Midyear">Midyear</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-sm font-medium text-gray-500 mb-2">
            Publish Date:
          </Label>
          <Input
            type="date"
            value={assessment.publish_date || ""}
            onChange={(e) =>
              setAssessment({ ...assessment, publish_date: e.target.value })
            }
            className="bg-white border border-gray-300"
          />
        </div>
        <div>
          <Label className="text-sm font-medium text-gray-500 mb-2">
            Publish Time:
          </Label>
          <Input
            type="time"
            value={assessment.published_time || ""}
            onChange={(e) =>
              setAssessment({ ...assessment, published_time: e.target.value })
            }
            className="bg-white border border-gray-300"
          />
        </div>
        <div>
          <Label className="text-sm font-medium text-gray-500 mb-2">
            Course Components:
          </Label>
          <Input
            value={assessment.course_components || ""}
            onChange={(e) =>
              setAssessment({ ...assessment, course_components: e.target.value })
            }
            className="bg-white border border-gray-300"
            placeholder="e.g., Lecture, Lab"
          />
        </div>
        <div>
          <Label className="text-sm font-medium text-gray-500 mb-2">
            Question Type:
          </Label>
          <Input
            value={assessment.question_type || ""}
            onChange={(e) =>
              setAssessment({ ...assessment, question_type: e.target.value })
            }
            className="bg-white border border-gray-300"
            placeholder="e.g., Mixed, Multiple Choice"
          />
        </div>
      </div>
    </div>
  );
};

export default AssessmentDetailsForm;
