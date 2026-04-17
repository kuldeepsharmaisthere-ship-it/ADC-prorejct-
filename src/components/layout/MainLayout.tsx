'use client';

import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { CopilotPanel } from "./CopilotPanel";
import { usePathname } from "next/navigation";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/" || pathname === "/circuit-lab") {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar is fixed on the left */}
      <Sidebar />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-[96px] md:pr-[336px]">
        <Header />
        
        {/* Dynamic content (e.g. tabs) goes here */}
        <main className="flex-1 overflow-auto p-4 pt-0">
          <div className="h-full glass-panel border border-white/5 rounded-2xl bg-black/20 backdrop-blur-xl relative overflow-hidden shadow-inner mt-4 p-6">
            {children}
          </div>
        </main>
      </div>

      {/* Copilot is fixed on the right */}
      <CopilotPanel />
    </div>
  );
}
