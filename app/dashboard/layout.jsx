// app/dashboard/layout.js
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation"; 
import HeaderWrapper from "./components/HeaderWrapper"; 

export default async function TeacherLayout({ children }) {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    await supabase.auth.signOut();
    redirect("/login");
  }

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
      <HeaderWrapper user={user} role={profile?.role} />
      <main className="flex-1">{children}</main>
    </div>
  );
}
