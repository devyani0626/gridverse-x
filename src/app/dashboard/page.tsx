
"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { CityScene } from "@/components/city/CityScene";
import { FuturisticNav } from "@/components/navigation/FuturisticNav";
import { EnergyChart } from "@/components/dashboard/EnergyChart";
import { ForecastingPanel } from "@/components/dashboard/ForecastingPanel";
import { TradingEngine } from "@/components/dashboard/TradingEngine";
import { ControlPanel } from "@/components/dashboard/ControlPanel";
import { EnergyFlowViz } from "@/components/dashboard/EnergyFlowViz";
import { 
  Zap, 
  Database, 
  TrendingUp, 
  Activity,
  Layers,
  User,
  ShieldCheck,
  Globe,
  Wallet,
  Cpu,
  ArrowRightLeft,
  Leaf,
  BarChart3,
  Flame,
  DollarSign,
  TrendingDown,
  MoveHorizontal,
  Box
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Line, LineChart, ResponsiveContainer } from "recharts";

interface Block {
  id: string;
  number: number;
  hash: string;
  energy: string;
  timestamp: string;
  location: string;
}

interface PricePoint {
  time: string;
  price: number;
}

interface GridDataPoint {
  time: string;
  demand: number;
  supply: number;
}

const REGIONS = [
  "Sector Alpha", 
  "Sector Beta", 
  "Industrial Hub A", 
  "Residential Zone 4", 
  "Data Center Cluster", 
  "Tech Park North"
];

export default function DashboardPage() {
  const [activeModule, setActiveModule] = useState("dashboard");
  const [disasterMode, setDisasterMode] = useState(false);
  const [autoTrading, setAutoTrading] = useState(true);
  
  // Simulation Metrics
  const [price, setPrice] = useState(5.45); 
  const [basePrice] = useState(5.25);
  const [totalDemand, setTotalDemand] = useState(1240);
  const [totalSupply, setTotalSupply] = useState(1180);
  const [priceHistory, setPriceHistory] = useState<PricePoint[]>([]);
  const [gridHistory, setGridHistory] = useState<GridDataPoint[]>([]);
  
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    
    // Initial Blockchain state
    const initialBlocks = Array.from({ length: 8 }).map((_, i) => ({
      id: `initial-${i}-${Math.random()}`,
      number: 94200 + i,
      hash: Math.random().toString(16).slice(2, 8),
      energy: (50 + Math.random() * 100).toFixed(1),
      timestamp: new Date(Date.now() - i * 5000).toLocaleTimeString(),
      location: REGIONS[i % REGIONS.length]
    })).reverse();
    setBlocks(initialBlocks);

    // Initial Histories
    setPriceHistory(Array.from({ length: 15 }).map((_, i) => ({
      time: i.toString(),
      price: 5.25 + (Math.random() - 0.5)
    })));

    setGridHistory(Array.from({ length: 10 }).map((_, i) => ({
      time: `${i}:00`,
      demand: 1000 + Math.random() * 500,
      supply: 900 + Math.random() * 600
    })));

    // Real-time Simulation Interval
    const simInterval = setInterval(() => {
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      
      setTotalDemand(prev => {
        const delta = (Math.random() - 0.45) * 40; 
        return Math.max(800, prev + delta);
      });

      setTotalSupply(prev => {
        const volatility = disasterMode ? -80 : 20;
        const delta = (Math.random() - 0.5) * 30 + volatility;
        return Math.max(600, prev + delta);
      });

      setBlocks(prev => {
        const nextNum = prev.length > 0 ? prev[0].number + 1 : 94200;
        const newBlock = {
          id: Math.random().toString(36).substr(2, 9),
          number: nextNum,
          hash: Math.random().toString(16).slice(2, 8),
          energy: (40 + Math.random() * 150).toFixed(1),
          timestamp: new Date().toLocaleTimeString(),
          location: REGIONS[Math.floor(Math.random() * REGIONS.length)]
        };
        return [newBlock, ...prev.slice(0, 15)];
      });
    }, 3000);

    return () => clearInterval(simInterval);
  }, [disasterMode]);

  // Update derived metrics (Price) and history logs
  useEffect(() => {
    const ratio = totalDemand / totalSupply;
    const newPrice = basePrice * ratio;
    setPrice(newPrice);
    
    const timeLabel = new Date().toLocaleTimeString([], { second: '2-digit' });

    setPriceHistory(prev => [...prev.slice(1), { time: timeLabel, price: newPrice }]);
    setGridHistory(prev => [...prev.slice(1), { time: timeLabel, demand: totalDemand, supply: totalSupply }]);
  }, [totalDemand, totalSupply, basePrice]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    setScrollProgress(scrollTop / (scrollHeight - clientHeight));
  };

  if (!mounted) return null;

  return (
    <div className={cn(
      "min-h-screen bg-background text-foreground flex flex-col overflow-hidden transition-colors duration-1000 font-body",
      disasterMode && "disaster-mode"
    )}>
      <div className="fixed inset-0 pointer-events-none hud-scanline opacity-[0.03] z-[999]" />
      <div className="fixed inset-0 pointer-events-none animate-scan bg-gradient-to-b from-primary/5 to-transparent h-1 w-full z-[1000]" />

      <FuturisticNav 
        activeModule={activeModule} 
        setActiveModule={setActiveModule} 
        disasterMode={disasterMode}
      />

      <main className="flex-1 flex flex-col lg:flex-row relative mt-20">
        <div className={cn(
          "flex-1 relative order-2 lg:order-1 overflow-hidden transition-all duration-700 ease-in-out",
          activeModule === "grid" || activeModule === "flow" ? "h-full lg:flex-[3]" : "h-[40vh] lg:h-auto"
        )}>
          {activeModule === "flow" ? (
             <EnergyFlowViz />
          ) : (
            <CityScene disasterMode={disasterMode} scrollProgress={scrollProgress} />
          )}
          
          <div className="absolute top-6 left-6 pointer-events-none space-y-4 z-10">
            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="glass-panel p-4 rounded-2xl border-white/10 backdrop-blur-md">
              <p className="text-[10px] font-mono text-primary uppercase mb-2 flex items-center gap-2">
                <Globe className="w-3 h-3 animate-pulse" /> Grid Telemetry Live
              </p>
              <div className="flex items-end gap-2">
                <h3 className="text-3xl font-headline font-extrabold tracking-tighter">${price.toFixed(2)}</h3>
                <span className={cn("text-[10px] font-bold mb-1", price > 6.0 ? "text-destructive" : "text-secondary")}>
                  {price > 6.0 ? "▲ PEAK" : "▼ STABLE"}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-4 text-[9px] font-mono uppercase text-white/40">
                <div>Load: <span className="text-white">{totalDemand.toFixed(0)} MW</span></div>
                <div>Flow: <span className="text-white">{totalSupply.toFixed(0)} MW</span></div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ x: -20, opacity: 0 }} 
              animate={{ x: 0, opacity: 1 }} 
              transition={{ delay: 0.2 }}
              className="glass-panel p-3 rounded-xl border-white/10 backdrop-blur-sm w-48"
            >
              <p className="text-[8px] font-bold text-white/40 uppercase mb-2">Price Volatility Index</p>
              <div className="h-12 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={priceHistory}>
                    <Line 
                      type="monotone" 
                      dataKey="price" 
                      stroke={price > 6.0 ? "#EF4444" : "#22D3EE"} 
                      strokeWidth={2} 
                      dot={false} 
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>
        </div>

        <aside 
          ref={containerRef}
          onScroll={handleScroll}
          className="w-full lg:w-[440px] glass-panel border-l-0 lg:border-l border-white/10 p-6 flex flex-col gap-6 overflow-y-auto order-1 lg:order-2 custom-scrollbar z-20 backdrop-blur-xl"
        >
          <AnimatePresence mode="wait">
            {activeModule === "dashboard" && (
              <motion.div key="dash" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <Layers className="w-5 h-5 text-primary" />
                  <h2 className="font-headline font-bold text-xl uppercase tracking-tighter">Command Center</h2>
                </div>

                {/* Dynamic Pricing Engine Card */}
                <div className="glass-panel p-5 rounded-2xl border-none space-y-4 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <DollarSign className="w-16 h-16 text-accent" />
                  </div>
                  <h3 className="font-headline font-bold text-sm uppercase tracking-widest flex items-center gap-2">
                    <TrendingUp className="text-accent w-4 h-4" /> Dynamic Pricing Engine
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] text-white/40 uppercase font-bold">Base Rate</p>
                      <p className="text-lg font-mono font-bold">${basePrice.toFixed(2)}</p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-[10px] text-white/40 uppercase font-bold">D/S Ratio</p>
                      <p className={cn("text-lg font-mono font-bold", totalDemand > totalSupply ? "text-destructive" : "text-secondary")}>
                        {(totalDemand / totalSupply).toFixed(2)}x
                      </p>
                    </div>
                  </div>
                  <Separator className="bg-white/5" />
                  <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                    <div className="flex items-center gap-2">
                      <div className={cn("p-1.5 rounded-lg", price > 6 ? "bg-destructive/20" : "bg-secondary/20")}>
                        {price > 6 ? <TrendingUp className="w-4 h-4 text-destructive" /> : <TrendingDown className="w-4 h-4 text-secondary" />}
                      </div>
                      <span className="text-xs font-bold uppercase">Market Rate</span>
                    </div>
                    <span className="text-xl font-mono font-bold text-accent">${price.toFixed(2)}</span>
                  </div>
                </div>

                <EnergyChart data={gridHistory} />
                <ForecastingPanel />
              </motion.div>
            )}

            {activeModule === "flow" && (
              <motion.div key="flow-stats" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <MoveHorizontal className="w-5 h-5 text-secondary" />
                  <h2 className="font-headline font-bold text-xl uppercase tracking-tighter">Flow Telemetry</h2>
                </div>
                <div className="glass-panel p-6 rounded-2xl border-none space-y-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] font-bold uppercase text-white/40">Transmission Efficiency</span>
                      <span className="text-lg font-mono font-bold text-secondary">98.4%</span>
                    </div>
                    <Progress value={98.4} className="h-1.5 bg-white/5" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                      <p className="text-[9px] font-bold text-white/40 uppercase mb-1">Packet Loss</p>
                      <p className="text-sm font-mono font-bold">0.02%</p>
                    </div>
                    <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                      <p className="text-[9px] font-bold text-white/40 uppercase mb-1">Latency</p>
                      <p className="text-sm font-mono font-bold">4.2ms</p>
                    </div>
                  </div>
                </div>
                <TradingEngine currentDemand={totalDemand} currentSupply={totalSupply} />
              </motion.div>
            )}

            {activeModule === "analytics" && (
              <motion.div key="stats" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-5 h-5 text-accent" />
                  <h2 className="font-headline font-bold text-xl uppercase tracking-tighter">Grid Analytics</h2>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="glass-panel p-4 rounded-2xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Leaf className="w-3 h-3 text-secondary" />
                      <span className="text-[10px] font-bold uppercase text-white/40">Carbon Offset</span>
                    </div>
                    <p className="text-xl font-mono font-bold">1.24 <span className="text-[10px] text-muted-foreground">Tons</span></p>
                  </div>
                  <div className="glass-panel p-4 rounded-2xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Flame className="w-3 h-3 text-destructive" />
                      <span className="text-[10px] font-bold uppercase text-white/40">System Heat</span>
                    </div>
                    <p className="text-xl font-mono font-bold">42.8 <span className="text-[10px] text-muted-foreground">°C</span></p>
                  </div>
                </div>

                <div className="glass-panel p-6 rounded-2xl border-none space-y-4">
                  <h3 className="font-headline font-bold text-sm uppercase tracking-widest flex items-center gap-2">
                    <Activity className="text-accent w-4 h-4" /> Stability Index
                  </h3>
                  <EnergyChart data={gridHistory} />
                </div>
              </motion.div>
            )}

            {activeModule === "control" && (
              <motion.div key="ctrl" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }}>
                <ControlPanel 
                  disasterMode={disasterMode} 
                  setDisasterMode={setDisasterMode}
                  autoTrading={autoTrading}
                  setAutoTrading={setAutoTrading}
                />
              </motion.div>
            )}

            {activeModule === "blockchain" && (
              <motion.div key="chain" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Database className="w-5 h-5 text-secondary" />
                  <h2 className="font-headline font-bold text-xl uppercase tracking-tighter">Distributed Ledger</h2>
                </div>
                <ScrollArea className="h-[calc(100vh-280px)] pr-4">
                  <div className="space-y-3">
                    {blocks.map((block) => (
                      <div key={block.id} className="glass-panel p-4 rounded-xl border-white/10 hover:border-primary/30 transition-all">
                        <div className="flex justify-between items-start mb-3">
                          <Badge variant="outline" className="text-[10px] border-secondary/50 text-secondary">{block.location}</Badge>
                          <span className="text-[10px] font-mono text-white/40">{block.timestamp}</span>
                        </div>
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                            <Box className="w-4 h-4 text-secondary" />
                          </div>
                          <div>
                            <p className="text-xs font-bold font-mono">BLOCK #{block.number}</p>
                            <p className="text-[10px] text-white/40 truncate w-48">TXID: {block.hash}...</p>
                          </div>
                        </div>
                        <Separator className="my-2 bg-white/5" />
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-white/60">Transferred</span>
                          <span className="text-secondary font-bold">{block.energy} kWh</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </motion.div>
            )}

            {activeModule === "trading" && (
              <motion.div key="trade" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <ArrowRightLeft className="w-5 h-5 text-secondary" />
                  <h2 className="font-headline font-bold text-xl uppercase tracking-tighter">P2P Marketplace</h2>
                </div>
                <TradingEngine currentDemand={totalDemand} currentSupply={totalSupply} />
              </motion.div>
            )}

            {activeModule === "profile" && (
              <motion.div key="prof" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <User className="w-5 h-5 text-accent" />
                  <h2 className="font-headline font-bold text-xl uppercase tracking-tighter">Node Operator</h2>
                </div>
                
                <div className="glass-panel p-6 rounded-3xl relative overflow-hidden text-center">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent to-transparent" />
                  <div className="w-24 h-24 rounded-full bg-accent/10 mx-auto mb-4 border-2 border-accent/20 flex items-center justify-center relative">
                    <User className="w-12 h-12 text-accent" />
                    <div className="absolute bottom-0 right-0 w-6 h-6 bg-secondary rounded-full border-4 border-background flex items-center justify-center">
                      <ShieldCheck className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  <h3 className="text-xl font-headline font-bold">OPERATOR_UNIT_X</h3>
                  <p className="text-xs text-muted-foreground mb-6 uppercase tracking-widest font-mono">GRID-SEC-CORE-001</p>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                      <Wallet className="w-4 h-4 text-secondary mx-auto mb-1" />
                      <p className="text-[8px] text-muted-foreground uppercase">Credits</p>
                      <p className="text-sm font-bold font-mono">$85,420</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                      <Globe className="w-4 h-4 text-primary mx-auto mb-1" />
                      <p className="text-[8px] text-muted-foreground uppercase">Managed Nodes</p>
                      <p className="text-sm font-bold font-mono">12 units</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </main>
    </div>
  );
}
