
"use client";

import React, { useState, useEffect } from "react";
import { ArrowRightLeft, User, Sparkles, Loader2, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { automateEnergyTrading, TradeEnergyOutput } from "@/ai/flows/automate-energy-trading";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface TradingEngineProps {
  currentDemand: number;
  currentSupply: number;
}

const INITIAL_PARTICIPANTS = [
  { id: "SEC-ALPHA-01", type: "sell", energy: 150, price: 5.2, zone: "Sector Alpha" },
  { id: "IND-HUB-03", type: "sell", energy: 200, price: 5.8, zone: "Industrial Hub" },
  { id: "TECH-CLUST-B", type: "sell", energy: 120, price: 4.95, zone: "Tech Cluster" },
  { id: "RES-ZONE-4", type: "buy", energy: 80, price: 6.1, zone: "Residential" },
  { id: "DATA-CORE-A", type: "buy", energy: 300, price: 6.5, zone: "Data Center" },
];

export function TradingEngine({ currentDemand, currentSupply }: TradingEngineProps) {
  const [trading, setTrading] = useState(false);
  const [lastTrade, setLastTrade] = useState<TradeEnergyOutput | null>(null);
  const [marketHealth, setMarketHealth] = useState(85);
  const [participants, setParticipants] = useState(INITIAL_PARTICIPANTS);

  // Sync market health and participant volatility with global simulation
  useEffect(() => {
    const health = (currentSupply / currentDemand) * 100;
    setMarketHealth(Math.min(100, Math.max(50, health)));

    setParticipants(prev => prev.map(p => ({
      ...p,
      energy: Math.max(10, p.energy + (Math.random() - 0.5) * 10)
    })));
  }, [currentDemand, currentSupply]);

  const simulateTrade = async () => {
    setTrading(true);
    try {
      const marketOffers = participants.filter(p => p.type === 'sell').map(p => ({
        offerId: `off-${p.id}`,
        participantId: p.id,
        type: "sell" as const,
        energyAmountKwh: p.energy,
        pricePerKwh: p.price,
        timestamp: new Date().toISOString(),
      }));

      const result = await automateEnergyTrading({
        participantId: "LOCAL_UNIT_X",
        tradeType: "buy",
        energyAmountKwh: 100,
        pricePreferencePerKwh: 6.00,
        marketOffers,
        currentTimestamp: new Date().toISOString(),
      });
      setLastTrade(result);
    } catch (error) {
      console.error("AI Matchmaker failed", error);
    } finally {
      setTrading(false);
    }
  };

  return (
    <Card className="glass-panel border-none bg-transparent shadow-none group">
      <CardHeader className="pb-4">
        <CardTitle className="font-headline text-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="text-secondary w-5 h-5 group-hover:rotate-180 transition-transform duration-700" />
            AI P2P Marketplace
          </div>
          <Badge variant="outline" className="text-[8px] border-secondary/50 text-secondary uppercase animate-pulse">Live Liquidity</Badge>
        </CardTitle>
        <CardDescription className="text-[10px] uppercase tracking-widest text-white/40">Real-time matching of mesh network participants</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Market Participants Visualization */}
          <div className="space-y-3">
            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2 flex items-center justify-between">
              <span>Active Market Participants</span>
              <span className="text-secondary">{marketHealth.toFixed(1)}% Liquidity</span>
            </p>
            <div className="space-y-2">
              {participants.map((p) => (
                <div key={p.id} className="bg-white/5 rounded-xl p-2 border border-white/5 hover:border-white/10 transition-all">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[9px] font-mono text-white/60">{p.id}</span>
                    <Badge variant="outline" className={cn(
                      "text-[8px] h-3 px-1",
                      p.type === 'sell' ? "border-secondary/30 text-secondary" : "border-primary/30 text-primary"
                    )}>
                      {p.type.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress 
                      value={(p.energy / 350) * 100} 
                      className={cn(
                        "h-1 bg-white/5",
                        p.type === 'sell' ? "[&>div]:bg-secondary" : "[&>div]:bg-primary"
                      )} 
                    />
                    <span className="text-[9px] font-mono whitespace-nowrap">{p.energy.toFixed(0)} kWh</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                <User className="text-primary w-5 h-5" />
              </div>
              <div>
                <p className="text-[8px] font-bold text-white/40 uppercase">Your Node</p>
                <p className="text-xs font-headline font-bold">NODE_OPERATOR_001</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[8px] font-bold text-white/40 uppercase">Balance</p>
              <p className="text-xs font-mono font-bold text-secondary">85.4K CR</p>
            </div>
          </div>

          <Button 
            className="w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground font-headline font-bold uppercase tracking-widest py-6 rounded-2xl transition-all shadow-lg hover:shadow-secondary/20"
            onClick={simulateTrade}
            disabled={trading}
          >
            {trading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                MATCHING OFFERS...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                EXECUTE AI TRADE
              </div>
            )}
          </Button>

          {lastTrade && (
            <div className="mt-4 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className={cn(
                "p-4 rounded-2xl border-l-4 relative overflow-hidden",
                lastTrade.tradeExecuted ? "bg-secondary/5 border-secondary" : "bg-destructive/5 border-destructive"
              )}>
                <div className="absolute top-0 right-0 p-3 opacity-10">
                  <ShieldCheck className="w-12 h-12" />
                </div>
                
                <div className="flex justify-between items-center mb-4">
                  <Badge variant={lastTrade.tradeExecuted ? "secondary" : "destructive"} className="text-[8px] h-4">
                    {lastTrade.tradeExecuted ? "BLOCKCHAIN VERIFIED" : "NO LIQUIDITY"}
                  </Badge>
                  {lastTrade.transactionDetails && (
                    <span className="text-[8px] font-mono text-white/40">TXID: {lastTrade.transactionDetails.matchedOfferId?.slice(-8)}</span>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="text-center">
                      <p className="text-[8px] text-white/40 uppercase font-bold">You (Buyer)</p>
                      <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center mx-auto mt-1">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                    </div>
                    <div className="flex-1 px-4 text-center">
                      <div className="h-[1px] bg-gradient-to-r from-primary/50 via-secondary to-secondary/50 relative">
                        <ArrowRight className="w-3 h-3 text-secondary absolute -top-[6px] right-0 animate-bounce" />
                      </div>
                      <p className="text-[9px] font-mono mt-1 text-secondary">{lastTrade.transactionDetails?.energyAmountKwh.toFixed(1) || 0} kWh</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[8px] text-white/40 uppercase font-bold">Seller</p>
                      <div className="w-8 h-8 rounded bg-secondary/20 flex items-center justify-center mx-auto mt-1">
                        <User className="w-4 h-4 text-secondary" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[8px] font-bold text-white/40 uppercase">AI Strategy Reasoning</p>
                    <p className="text-[11px] text-foreground/90 leading-relaxed italic">"{lastTrade.aiReasoning}"</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
