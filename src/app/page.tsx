"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Zap, ShieldCheck, Github, Globe, Loader2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const enterGrid = () => {
    setLoading(true);
    setTimeout(() => {
      router.push("/dashboard");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1),transparent_70%)]" />
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-primary/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-secondary/10 rounded-full blur-[100px]" />

      <div className="relative z-10 max-w-4xl w-full text-center space-y-12">
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-primary-foreground/70 mb-4">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
             LIVE FEED: SMART GRID v4.2.0
          </div>
          
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.5)]">
              <Zap className="text-white w-10 h-10 fill-white" />
            </div>
          </div>

          <h1 className="text-6xl md:text-8xl font-headline font-extrabold tracking-tighter text-white">
            GRIDVERSE <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-secondary">X</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto font-light leading-relaxed">
            Decentralized AI-Driven Energy Management. Real-time monitoring for the Next Generation Smart City.
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-6 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          <Button 
            size="lg" 
            className="h-16 px-12 rounded-full bg-white text-black hover:bg-white/90 font-headline font-bold text-lg group transition-all"
            onClick={enterGrid}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Syncing Grid Nodes...
              </>
            ) : (
              <>
                ENTER COMMAND CENTER
                <ShieldCheck className="ml-2 w-5 h-5 group-hover:scale-110 transition-transform" />
              </>
            )}
          </Button>
          
          <Button variant="outline" size="lg" className="h-16 px-12 rounded-full border-white/20 bg-white/5 backdrop-blur-sm text-white hover:bg-white/10 font-headline font-semibold">
            VIEW PROTOCOLS
          </Button>
        </div>

        <div className="pt-24 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-50 grayscale hover:grayscale-0 transition-all duration-500 animate-in fade-in duration-1000 delay-700">
          <div className="flex flex-col items-center gap-2">
            <MapPin className="w-6 h-6" />
            <span className="text-[10px] font-mono tracking-widest uppercase">Global Nodes</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Globe className="w-6 h-6" />
            <span className="text-[10px] font-mono tracking-widest uppercase">Mesh Network</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Zap className="w-6 h-6" />
            <span className="text-[10px] font-mono tracking-widest uppercase">AI Balancing</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <ShieldCheck className="w-6 h-6" />
            <span className="text-[10px] font-mono tracking-widest uppercase">Ledger Sec</span>
          </div>
        </div>
      </div>

      {/* Tech HUD Accents */}
      <div className="fixed top-12 left-12 border-l border-t border-primary/30 w-12 h-12" />
      <div className="fixed top-12 right-12 border-r border-t border-primary/30 w-12 h-12" />
      <div className="fixed bottom-12 left-12 border-l border-b border-primary/30 w-12 h-12" />
      <div className="fixed bottom-12 right-12 border-r border-b border-primary/30 w-12 h-12" />
    </div>
  );
}
