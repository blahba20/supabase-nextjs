"use client";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

const SideBarMenu = ({ children }) => {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="flex flex-1 flex-col gap-4 p-4 pb-4 bg-[#f5f5f5]">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default SideBarMenu;
