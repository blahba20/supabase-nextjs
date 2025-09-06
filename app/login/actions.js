"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export async function login(formData) {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");

  const supabase = await createClient();

  // Authenticate
  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (authError) throw authError;

  // Fetch role from profiles
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  if (profileError) throw profileError;

  // Redirect based on role
  if (profile.role === "admin") {
    redirect("/admin/dashboard");
  } else if (profile.role === "teacher") {
    redirect("/dashboard");
  } else {
    redirect("/dashboard/student");
  }
}
