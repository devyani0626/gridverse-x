"use client";

import React, { useState } from "react";
import { BrainCircuit, Loader2, Sparkles, TrendingUp, AlertTriangle, Sun, CloudSun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { predictEnergyDemandSupply, PredictEnergyOutput } from "@/ai/flows/predict-energy-demand-supply";
import { predictSolarOutput, SolarForecastOutput } from "@/ai/flows/solar-weather-forecast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export function ForecastingPanel() {
  const [loading, setLoading] = useState(false);
  const [energyResult, setEnergyResult] = useState<PredictEnergyOutput | null>(null);
  const [solarResult, setSolarResult] = useState<SolarForecastOutput | null>(null);

  const runEnergyPrediction = async () => {
    setLoading(true);
    try {
      const history = [
        { timestamp: new Date(Date.now() - 3 * 3600000).toISOString(), demand: 1100, supply: 1050 },
        { timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), demand: 1150, supply: 1080 },
        { timestamp: new Date(Date.now() - 1 * 3600000).toISOString(), demand: 1200, supply: 1100 },
      ];
      const data = await predictEnergyDemandSupply({ history });
      setEnergyResult(data);
    } catch (error) {
      console.error("Forecasting sequence interrupted", error);
    } finally {
      setLoading(false);
    }
  };

  const runSolarPrediction = async () => {
    setLoading(true);
    try {
      const data = await predictSolarOutput({
        region: "Sector Alpha",
        currentWeather: {
          condition: "Cloudy",
          cloudCoverPercentage: 45,
          temperatureCelsius: 28,
          uvIndex: 6
        }
      });
      setSolarResult(data);
    } catch (error) {
      console.error("Solar prediction failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="glass-panel border-none bg-transparent shadow-none h-full flex flex-col group">
      <CardHeader className="pb-4">
        <CardTitle className="font-headline text-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BrainCircuit className="text-accent w-5 h-5 group-hover:rotate-12 transition-transform" />
            AI Grid Forecaster
          </div>
        </CardTitle>
        <CardDescription className="text-[10px] uppercase tracking-widest text-white/40">Neural Projections & Weather Intel</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <Tabs defaultValue="grid" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-white/5 border border-white/10 rounded-full mb-6">
            <TabsTrigger value="grid" className="rounded-full text-[10px] uppercase font-bold data-[state=active]:bg-primary">Grid Load</TabsTrigger>
            <TabsTrigger value="solar" className="rounded-full text-[10px] uppercase font-bold data-[state=active]:bg-secondary">Solar Weather</TabsTrigger>
          </TabsList>

          <TabsContent value="grid" className="space-y-4">
            <Button 
              size="sm" 
              className="w-full bg-primary/20 hover:bg-primary/30 border-primary/30 text-primary rounded-xl h-10 font-bold uppercase tracking-wider"
              onClick={runEnergyPrediction}
              disabled={loading}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <TrendingUp className="w-4 h-4 mr-2" />}
              {loading ? "SYNCING..." : "ANALYZE GRID LOAD"}
            </Button>

            {energyResult ? (
              <ScrollArea className="h-[240px] pr-4">
                <div className="space-y-4">
                  <div className="p-3 bg-accent/10 border border-accent/20 rounded-xl">
                    <p className="text-[10px] font-bold text-accent uppercase tracking-wider mb-2 flex items-center gap-2">
                      <Sparkles className="w-3 h-3" /> Strategist Insight
                    </p>
                    <p className="text-xs italic leading-relaxed text-foreground/80">"{energyResult.summary}"</p>
                  </div>
                  {energyResult.futurePredictions.map((p, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono text-white/40">{new Date(p.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <Badge variant="outline" className={cn(
                          "text-[8px] h-4",
                          p.riskLevel === 'LOW' ? "text-secondary" : p.riskLevel === 'MEDIUM' ? "text-accent" : "text-destructive"
                        )}>{p.riskLevel} RISK</Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-mono font-bold text-primary">{p.predictedDemand.toFixed(0)} MW</p>
                        <p className="text-[8px] text-white/40 uppercase">Projected Load</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : <PredictionPlaceholder message="Neural link offline. Scan grid to initiate forecasting." />}
          </TabsContent>

          <TabsContent value="solar" className="space-y-4">
            <Button 
              size="sm" 
              className="w-full bg-secondary/20 hover:bg-secondary/30 border-secondary/30 text-secondary rounded-xl h-10 font-bold uppercase tracking-wider"
              onClick={runSolarPrediction}
              disabled={loading}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sun className="w-4 h-4 mr-2" />}
              {loading ? "FETCHING DATA..." : "PREDICT SOLAR OUTPUT"}
            </Button>

            {solarResult ? (
              <ScrollArea className="h-[240px] pr-4">
                <div className="space-y-4">
                  <div className="p-3 bg-secondary/10 border border-secondary/20 rounded-xl">
                    <p className="text-[10px] font-bold text-secondary uppercase tracking-wider mb-2 flex items-center gap-2">
                      <CloudSun className="w-3 h-3" /> Weather Insight
                    </p>
                    <p className="text-xs italic leading-relaxed text-foreground/80">"{solarResult.aiInsight}"</p>
                    {solarResult.isStorageRecommended && (
                      <Badge className="mt-2 bg-secondary text-[8px] h-4">STORAGE RECOMMENDED</Badge>
                    )}
                  </div>
                  {solarResult.hourlyForecast.map((f, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono text-white/40">+{idx+1}H Forecast</span>
                        <div className="h-1.5 w-24 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-secondary" style={{ width: `${f.efficiencyRating}%` }} />
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-mono font-bold text-secondary">{f.predictedOutputKw.toFixed(1)} kW</p>
                        <p className="text-[8px] text-white/40 uppercase">Est. Output</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : <PredictionPlaceholder message="Weather telemetry connection verified. Waiting for solar scan." />}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function PredictionPlaceholder({ message }: { message: string }) {
  return (
    <div className="h-[240px] flex flex-col items-center justify-center text-center opacity-50 space-y-4">
      <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
        <Sparkles className="w-6 h-6 text-muted-foreground animate-pulse" />
      </div>
      <p className="text-[10px] text-muted-foreground uppercase tracking-widest max-w-[180px]">{message}</p>
    </div>
  );
}
