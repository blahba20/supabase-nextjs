// app/auth/callback/route.js
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(req) {
  const url = new URL(req.url);
  const supabase = await createClient();

  // Exchanges the code from the provider for a session and sets cookies
  await supabase.auth.exchangeCodeForSession();

  return NextResponse.redirect(new URL("/dashboard", url.origin));
}
