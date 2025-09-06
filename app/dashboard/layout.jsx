// app/dashboard/layout.js
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Header from "./components/Header"; // adjust path if needed

export default async function TeacherLayout({ children }) {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    await supabase.auth.signOut();
    redirect("/login");
  }

  // Get profile role
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== "teacher") {
    await supabase.auth.signOut();
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* 🔹 Header is now available on all /dashboard pages */}
      <Header user={user} role={profile?.role} />

      {/* Main dashboard content */}
      <main className="flex-1">{children}</main>
    </div>
  );
}
