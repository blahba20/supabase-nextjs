// middleware.js
import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function middleware(request) {
  // Prepare a response we can mutate cookies on
  const response = NextResponse.next();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return request.cookies.get(name)?.value;
        },
        set(name, value, options) {
          response.cookies.set({ name, value, ...options });
        },
        remove(name, options) {
          response.cookies.set({ name, value: "", ...options });
        },
      },
    }
  );

  // Attempt to refresh/validate session (no-op if no session)
  try {
    await supabase.auth.getUser();
  } catch (e) {
    // Safe to ignore here; middleware must return a response
    // console.log('supabase middleware getUser error', e)
  }

  return response;
}

export const config = {
  matcher: [
    // run middleware on non-static requests; tweak as needed
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
