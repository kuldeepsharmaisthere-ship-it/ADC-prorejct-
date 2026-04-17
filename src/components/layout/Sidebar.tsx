'use client';

import { BookOpen, Activity, Cpu, Edit3, Layers, Settings, Zap, Radio } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { label: "Notes", icon: BookOpen, href: "/notes" },
  { label: "Graphs", icon: Activity, href: "/simulation" },
  { label: "PLL Lab", icon: Cpu, href: "/pll" },
  { label: "Circuit Lab", icon: Radio, href: "/circuit-lab" },
  { label: "Practice", icon: Edit3, href: "/practice" },
  { label: "Revision", icon: Layers, href: "/revision" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 w-[72px] glass-panel border border-white/5 m-4 flex flex-col items-center z-50 bg-black/60 shadow-2xl backdrop-blur-2xl transition-all duration-300">
      
      {/* Brand Icon */}
      <div className="py-6 flex items-center justify-center mb-4 w-full border-b border-white/5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center border border-blue-500/40 shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:scale-105 transition-transform">
           <Zap className="w-5 h-5 text-blue-400 drop-shadow-[0_0_5px_rgba(59,130,246,0.8)]" />
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 w-full px-2 space-y-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="relative group flex items-center justify-center"
            >
              <div
                className={cn(
                  "w-12 h-12 flex items-center justify-center rounded-xl transition-all duration-300 relative overflow-hidden",
                  isActive 
                    ? "bg-blue-500/10 text-blue-400 border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.15)]" 
                    : "text-gray-400 hover:text-gray-200 hover:bg-white/5 hover:border-white/10 border border-transparent"
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                )}
                <item.icon className={cn("w-[22px] h-[22px] transition-transform duration-300", isActive ? "scale-110 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]" : "group-hover:scale-110 group-hover:text-gray-300")} />
              </div>

              {/* Tooltip Overlay */}
              <div className="absolute left-[70px] px-3 py-1.5 bg-gray-900 border border-white/10 rounded-md text-xs font-semibold text-white shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible translate-x-2 group-hover:translate-x-0 transition-all z-50 whitespace-nowrap">
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Settings Bottom */}
      <div className="pb-6 pt-4 w-full flex justify-center border-t border-white/5 relative group cursor-pointer">
         <div className="w-10 h-10 rounded-full hover:bg-white/5 flex items-center justify-center transition-colors">
           <Settings className="w-5 h-5 text-gray-500 group-hover:text-purple-400 transition-colors" />
         </div>
         {/* Settings Tooltip */}
         <div className="absolute left-[70px] bottom-6 px-3 py-1.5 bg-gray-900 border border-white/10 rounded-md text-xs font-semibold text-white shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible translate-x-2 group-hover:translate-x-0 transition-all z-50 whitespace-nowrap">
           System Preferences
         </div>
      </div>
    </aside>
  );
}
