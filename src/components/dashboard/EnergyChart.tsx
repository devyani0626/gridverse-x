
"use client";

import { Activity, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

interface DataPoint {
  time: string;
  demand: number;
  supply: number;
}

const chartConfig = {
  demand: {
    label: "Grid Demand (MW)",
    color: "hsl(var(--primary))",
  },
  supply: {
    label: "Grid Supply (MW)",
    color: "hsl(var(--secondary))",
  },
} satisfies ChartConfig;

export function EnergyChart({ data }: { data?: DataPoint[] }) {
  const defaultData = [
    { time: "00:00", demand: 850, supply: 900 },
    { time: "04:00", demand: 700, supply: 850 },
    { time: "08:00", demand: 1200, supply: 1100 },
    { time: "12:00", demand: 1100, supply: 1400 },
    { time: "16:00", demand: 1500, supply: 1300 },
    { time: "20:00", demand: 1350, supply: 1200 },
    { time: "23:59", demand: 900, supply: 950 },
  ];

  const displayData = data && data.length > 0 ? data : defaultData;

  return (
    <Card className="glass-panel border-none bg-transparent shadow-none overflow-hidden group">
      <CardHeader className="pb-2">
        <CardTitle className="font-headline text-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="text-primary w-5 h-5 group-hover:animate-pulse" />
            Supply vs Demand Flux
          </div>
          <div className="flex gap-2">
             <div className="px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-[8px] text-primary uppercase font-bold tracking-widest flex items-center gap-1">
              <ArrowDownToLine className="w-2 h-2" /> Demand
            </div>
            <div className="px-2 py-0.5 rounded-full bg-secondary/10 border border-secondary/20 text-[8px] text-secondary uppercase font-bold tracking-widest flex items-center gap-1">
              <ArrowUpFromLine className="w-2 h-2" /> Supply
            </div>
          </div>
        </CardTitle>
        <CardDescription className="text-[10px] uppercase tracking-wider text-white/40">Real-time balancing of mesh network nodes</CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <ChartContainer config={chartConfig} className="h-[220px] w-full">
          <AreaChart
            data={displayData}
            margin={{ left: 0, right: 0, top: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="fillDemand" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-demand)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--color-demand)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fillSupply" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-supply)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--color-supply)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 10, fill: "rgba(255,255,255,0.3)" }}
            />
            <YAxis hide domain={[0, 2000]} />
            <ChartTooltip
              cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }}
              content={<ChartTooltipContent />}
            />
            <Area
              dataKey="demand"
              type="monotone"
              fill="url(#fillDemand)"
              stroke="var(--color-demand)"
              strokeWidth={3}
              dot={false}
              isAnimationActive={false}
            />
            <Area
              dataKey="supply"
              type="monotone"
              fill="url(#fillSupply)"
              stroke="var(--color-supply)"
              strokeWidth={3}
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
