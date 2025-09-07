"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, UserCheck } from "lucide-react";

const StudentNavigation = ({ subjectId }) => {
  const pathname = usePathname();
  
  const isActive = (path) => {
    return pathname.includes(path);
  };

  return (
    <div className="flex space-x-4 mb-6">
      <Link
        href={`/dashboard/subjects/${subjectId}/students`}
        className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
          !isActive("/active") 
            ? "bg-[#27568b] text-white" 
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        <Users size={18} />
        <span>All Students</span>
      </Link>
      
      <Link
        href={`/dashboard/subjects/${subjectId}/students/active`}
        className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
          isActive("/active") 
            ? "bg-[#27568b] text-white" 
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        <UserCheck size={18} />
        <span>Active Enrolled</span>
      </Link>
    </div>
  );
};

export default StudentNavigation;