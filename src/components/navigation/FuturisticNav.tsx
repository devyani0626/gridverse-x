
"use client";

import React from "react";
import { 
  LayoutDashboard, 
  Globe, 
  TrendingUp, 
  ArrowRightLeft, 
  Database, 
  Settings, 
  User,
  Zap,
  ShieldAlert,
  ZapOff,
  MoveHorizontal
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface FuturisticNavProps {
  activeModule: string;
  setActiveModule: (module: string) => void;
  disasterMode: boolean;
}

const modules = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "grid", label: "3D Grid", icon: Globe },
  { id: "flow", label: "Energy Flow", icon: MoveHorizontal },
  { id: "analytics", label: "Analytics", icon: TrendingUp },
  { id: "trading", label: "P2P Hub", icon: ArrowRightLeft },
  { id: "blockchain", label: "Ledger", icon: Database },
  { id: "control", label: "Control", icon: Settings },
  { id: "profile", label: "Profile", icon: User },
];

export function FuturisticNav({ activeModule, setActiveModule, disasterMode }: FuturisticNavProps) {
  return (
    <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-fit">
      <div className={cn(
        "glass-panel px-4 py-2 rounded-full flex items-center gap-1 transition-all duration-500",
        disasterMode && "border-destructive/40 shadow-destructive/20"
      )}>
        <div className="flex items-center gap-3 px-4 mr-4 border-r border-white/10">
          <div className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
            disasterMode ? "bg-destructive animate-pulse" : "bg-primary"
          )}>
            {disasterMode ? <ShieldAlert className="text-white w-5 h-5" /> : <Zap className="text-white w-5 h-5 fill-white" />}
          </div>
          <span className="font-headline font-extrabold text-sm tracking-tighter text-white hidden md:block">
            GRIDVERSE <span className={cn("italic", disasterMode ? "text-destructive" : "text-primary")}>X</span>
          </span>
        </div>

        <div className="flex items-center gap-1">
          {modules.map((mod) => (
            <Button
              key={mod.id}
              variant="ghost"
              size="sm"
              onClick={() => setActiveModule(mod.id)}
              className={cn(
                "rounded-full transition-all duration-300 px-4 h-9",
                activeModule === mod.id 
                  ? "bg-white/10 text-white neon-text-cyan shadow-[0_0_15px_rgba(34,211,238,0.2)]" 
                  : "text-muted-foreground hover:text-white hover:bg-white/5"
              )}
            >
              <mod.icon className={cn("w-4 h-4 mr-2", activeModule === mod.id && "animate-pulse")} />
              <span className="text-[11px] font-headline font-semibold uppercase tracking-wider hidden lg:block">
                {mod.label}
              </span>
            </Button>
          ))}
        </div>
      </div>
    </nav>
  );
}
