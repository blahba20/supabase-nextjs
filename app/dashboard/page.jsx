// app/dashboard/page.jsx
import dynamic from "next/dynamic"; 
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
const ClassOverview = dynamic(() => import("./components/ClassOverview"));

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data?.user) redirect("/login");
  

  return (
    <>
      <ClassOverview />
    </>
  );
}
