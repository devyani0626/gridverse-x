
"use client";

import React from "react";
import { 
  ShieldAlert, 
  RotateCcw, 
  Zap, 
  Activity, 
  Cpu, 
  Settings2,
  Lock,
  Unlock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

interface ControlPanelProps {
  disasterMode: boolean;
  setDisasterMode: (val: boolean) => void;
  autoTrading: boolean;
  setAutoTrading: (val: boolean) => void;
}

export function ControlPanel({ disasterMode, setDisasterMode, autoTrading, setAutoTrading }: ControlPanelProps) {
  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
        <h3 className="font-headline font-bold text-lg flex items-center gap-2 mb-6">
          <Settings2 className="w-5 h-5 text-primary" />
          Grid Sovereignty
        </h3>

        <div className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
            <div className="space-y-0.5">
              <Label className="text-xs uppercase tracking-widest text-muted-foreground">Autonomous Trading</Label>
              <p className="text-[10px] text-white/40">AI-driven P2P matching enabled</p>
            </div>
            <Switch 
              checked={autoTrading} 
              onCheckedChange={setAutoTrading} 
              className="data-[state=checked]:bg-primary"
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-xs uppercase tracking-widest text-muted-foreground">Grid Load Multiplier</Label>
              <span className="text-xs font-mono text-primary">1.4x</span>
            </div>
            <Slider defaultValue={[40]} max={100} step={1} className="[&_[role=slider]]:bg-primary" />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-xs uppercase tracking-widest text-muted-foreground">Renewable Priority</Label>
              <span className="text-xs font-mono text-secondary">85%</span>
            </div>
            <Slider defaultValue={[85]} max={100} step={1} className="[&_[role=slider]]:bg-secondary" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Button 
          onClick={() => setDisasterMode(!disasterMode)}
          variant="outline" 
          className={cn(
            "h-24 flex flex-col gap-2 rounded-2xl border-white/10 transition-all duration-500",
            disasterMode 
              ? "bg-destructive text-white border-destructive shadow-[0_0_30px_rgba(239,68,68,0.4)]" 
              : "bg-white/5 hover:bg-destructive/10 hover:border-destructive/50"
          )}
        >
          <ShieldAlert className={cn("w-6 h-6", disasterMode && "animate-ping")} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">
            {disasterMode ? "ABORT DISASTER" : "TRIGGER DISASTER"}
          </span>
        </Button>

        <Button 
          variant="outline" 
          className="h-24 flex flex-col gap-2 rounded-2xl bg-white/5 border-white/10 hover:bg-white/10 hover:border-primary/50 group"
        >
          <RotateCcw className="w-6 h-6 group-hover:rotate-180 transition-transform duration-500" />
          <span className="text-[10px] font-bold uppercase tracking-tighter">RESET SIMULATION</span>
        </Button>
      </div>

      <div className="glass-panel p-4 rounded-xl border-white/5 grid grid-cols-3 gap-2">
        <div className="text-center p-2 bg-white/5 rounded-lg border border-white/5">
          <Cpu className="w-4 h-4 mx-auto mb-1 text-accent" />
          <p className="text-[8px] text-muted-foreground uppercase">CPU</p>
          <p className="text-[10px] font-bold">12%</p>
        </div>
        <div className="text-center p-2 bg-white/5 rounded-lg border border-white/5">
          <Activity className="w-4 h-4 mx-auto mb-1 text-secondary" />
          <p className="text-[8px] text-muted-foreground uppercase">NET</p>
          <p className="text-[10px] font-bold">42MB/s</p>
        </div>
        <div className="text-center p-2 bg-white/5 rounded-lg border border-white/5">
          <Lock className="w-4 h-4 mx-auto mb-1 text-primary" />
          <p className="text-[8px] text-muted-foreground uppercase">AUTH</p>
          <p className="text-[10px] font-bold">OK</p>
        </div>
      </div>
    </div>
  );
}
