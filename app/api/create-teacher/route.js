// app/api/create-teacher/route.js
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // ⚡ must be service role, not anon
);

export async function POST(req) {
  try {
    const { email, password, fullName } = await req.json(); // match frontend

    // Create the teacher user
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // auto-confirm account
      user_metadata: { full_name: fullName, role: "teacher" },
    });

    if (error) throw error;

    const createdUser = data?.user;
    if (!createdUser) throw new Error("No user returned from Supabase");

    // Insert into profiles table using the schema's column names
    await supabase.from("profiles").insert({
      id: createdUser.id,
      email,
      role: "teacher",
      full_name: fullName,
    });

    return NextResponse.json({ success: true, user: createdUser });
  } catch (err) {
    console.error("❌ Error creating teacher:", err.message);
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 400 }
    );
  }
}
