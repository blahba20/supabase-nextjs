"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";

const Header = ({ user, role }) => {
  const router = useRouter();

  // 🔹 Handle logout
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <header className="bg-white shadow-sm border border-gray-300">
      <div className="max-w-screen-xl mx-auto p-4 flex items-center justify-between">
        {/* 🔹 Left side: App name + role */}
        <div className="flex flex-col">
          <h2 className="text-2xl font-bold text-blue-600 tracking-tight">
            EduTrack
          </h2>
          <span className="text-sm text-gray-600">
            Welcome, {user.user_metadata?.full_name || "User"} 👋
          </span>
        </div>

        {/* 🔹 User dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <img
              src={
                user.user_metadata?.avatar_url ||
                "/avatar-default-icon.png"
              }
              height={40}
              width={40}
              alt="Profile Image"
              className="rounded-full cursor-pointer"
            />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="min-w-64 p-3 rounded-lg bg-white border border-gray-300 shadow-sm"
          >
            <div className="flex items-center gap-3 px-1 pb-2">
              <div className="flex flex-col text-sm">
                <span className="font-medium">
                  {user.user_metadata?.full_name || "Anonymous"}
                </span>
                <span className="text-muted-foreground text-xs">
                  {user.email}
                </span>
              </div>
            </div>

            <Separator className="my-2" />

            <DropdownMenuItem asChild>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 min-w-full text-left text-sm transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Log out
              </button>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;
