// app/auth/confirm/route.js
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export async function GET(req) {
  const url = new URL(req.url);
  const token_hash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type"); // typically "email"
  const next = url.searchParams.get("next") || "/dashboard";

  if (token_hash && type) {
    const supabase = await createClient();
    await supabase.auth.verifyOtp({ type, token_hash });
    redirect(next);
  }
  redirect("/login");
}
