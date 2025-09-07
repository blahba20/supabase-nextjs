"use client";
"useCache";
import * as React from "react";
import {
  BookOpenCheck,
  CalendarDays,
  FileEdit,
  LayoutGrid,
  Scale,
  Trophy,
  Users,
} from "lucide-react";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { useParams } from "next/navigation";

export function AppSidebar({ ...props }) {
  const { subjectId } = useParams();

  const navMain = [
    { title: "Dashboard", url: "/dashboard", icon: LayoutGrid },
    {
      title: "Subjects",
      url: `/dashboard/subjects/${subjectId}/details`,
      icon: BookOpenCheck,
    },
    {
      title: "Students",
      url: `/dashboard/subjects/${subjectId}/students`,
      icon: Users,
    },
    {
      title: "Attendance",
      url: `/dashboard/subjects/${subjectId}/attendance`,
      icon: CalendarDays,
    },
    {
      title: "Assessment",
      url: `/dashboard/subjects/${subjectId}/assessment`,
      icon: FileEdit,
    },
    {
      title: "Leaderboard",
      url: `/dashboard/subjects/${subjectId}/leaderboard`,
      icon: Trophy,
    },
    {
      title: "Grading",
      url: `/dashboard/subjects/${subjectId}/grading`,
      icon: Scale,
    },
  ];

  return (
    <Sidebar
      variant="floating"
      collapsible="icon"
      className="bg-[#f5f5f5]"
      {...props}
    >
      <SidebarHeader className="bg-white rounded-t-lg">
        <TeamSwitcher />
      </SidebarHeader>
      <SidebarContent className="bg-white relative overflow-hidden">
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter className="bg-white rounded-b-lg">
        {/* NavUser can stay but you need to pass static/default user info */}
        <NavUser user={{ name: "Instructor" }} />
      </SidebarFooter>
    </Sidebar>
  );
}
