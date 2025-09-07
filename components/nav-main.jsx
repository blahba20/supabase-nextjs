"use client";
"useCache";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { twMerge } from "tailwind-merge";

export function NavMain({ items }) {
  const path = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="tracking-wider text-white">v.1.0</SidebarGroupLabel>
      <SidebarMenu className="space-y-2">
        {items.map((item) => {
          return (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild tooltip={item.title}>
                <a href={item.url}
                  className={twMerge(
                    `flex items-center gap-3 w-full rounded-md transition-colors duration-200 py-5 ${
                      path === item.url && "bg-[#27568b] text-white shadow-sm"
                    }`
                  )}>
                  {item.icon && <item.icon style={{ width: 20, height: 20 }} />}
                  <span className="text-base font-medium tracking">
                    {item.title}
                  </span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
