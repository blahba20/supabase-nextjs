"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";

export default function HeaderWrapper({ user, role }) {
  const pathname = usePathname();

  const showHeader =
    pathname === "/dashboard" || pathname === "/dashboard/classes/new";

  if (!showHeader) return null;

  return <Header user={user} role={role} />;
}
