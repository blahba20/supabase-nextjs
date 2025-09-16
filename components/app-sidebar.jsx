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
  PanelLeftClose,
  PanelLeftOpen,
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
import { Button } from "@/components/ui/button";
import { useParams } from "next/navigation";

export function AppSidebar({ ...props }) {
  const { subjectId } = useParams();
  const [isHidden, setIsHidden] = React.useState(false);

  const toggleSidebar = () => {
    setIsHidden(!isHidden);
  };

  // Keyboard shortcut for sidebar toggle
  React.useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey && event.key === 'b') {
        event.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navMain = [
    { title: "Classes", url: "/dashboard", icon: LayoutGrid },
    {
      title: "Class Dashboard",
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
    <>
      {/* Toggle Button - Always visible */}
      <Button
        onClick={toggleSidebar}
        variant="outline"
        size="icon"
        className={`fixed top-4 z-50 bg-white border-gray-300 hover:bg-gray-50 transition-all duration-300 ${
          isHidden ? 'left-4' : 'left-[280px]'
        }`}
        title={`${isHidden ? 'Show' : 'Hide'} sidebar (Ctrl+B)`}
      >
        {isHidden ? (
          <PanelLeftOpen className="h-4 w-4" />
        ) : (
          <PanelLeftClose className="h-4 w-4" />
        )}
      </Button>

      {/* Sidebar */}
      {!isHidden && (
        <Sidebar
          variant="floating"
          collapsible="icon"
          className="bg-[#f5f5f5] transition-all duration-300"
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
      )}
    </>
  );
}
