'use server';
/**
 * @fileOverview A Genkit flow for predicting future energy demand and supply for the GridVerse smart city.
 *
 * - predictEnergyDemandSupply - A function that handles the energy prediction process.
 * - PredictEnergyInput - The input type for the predictEnergyDemandSupply function.
 * - PredictEnergyOutput - The return type for the predictEnergyDemandSupply function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const PredictEnergyInputSchema = z.object({
  history: z.array(
    z.object({
      timestamp: z.string().describe('ISO 8601 timestamp of the data point.'),
      demand: z.number().describe('Energy demand at this timestamp in kWh.'),
      supply: z.number().describe('Energy supply at this timestamp in kWh.'),
    })
  ).describe('An array of historical energy demand and supply data points.'),
});
export type PredictEnergyInput = z.infer<typeof PredictEnergyInputSchema>;

const PredictEnergyOutputSchema = z.object({
  futurePredictions: z.array(
    z.object({
      timestamp: z.string(),
      predictedDemand: z.number(),
      predictedSupply: z.number(),
      riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
    })
  ).describe('An array of future energy demand and supply predictions with risk assessment.'),
  summary: z.string().describe('An AI-generated summary focusing on demand trends and supply stability.'),
});
export type PredictEnergyOutput = z.infer<typeof PredictEnergyOutputSchema>;

const getEnergyPredictionsTool = ai.defineTool(
  {
    name: 'getEnergyPredictions',
    description: 'Retrieves future energy demand and supply predictions using simulated LSTM modeling.',
    inputSchema: PredictEnergyInputSchema,
    outputSchema: z.object({
      futurePredictions: z.array(
        z.object({
          timestamp: z.string(),
          predictedDemand: z.number(),
          predictedSupply: z.number(),
          riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
        })
      ),
    }),
  },
  async (input) => {
    const mockFuturePredictions = Array.from({ length: 6 }).map((_, i) => {
      const date = new Date();
      date.setHours(date.getHours() + i + 1);
      const demand = 1200 + Math.random() * 800;
      const supply = 1100 + Math.random() * 600;
      const risk = demand > supply * 1.2 ? 'HIGH' : demand > supply ? 'MEDIUM' : 'LOW';
      return {
        timestamp: date.toISOString(),
        predictedDemand: parseFloat(demand.toFixed(2)),
        predictedSupply: parseFloat(supply.toFixed(2)),
        riskLevel: risk as any,
      };
    });
    return { futurePredictions: mockFuturePredictions };
  }
);

const predictEnergySummaryPrompt = ai.definePrompt({
  name: 'predictEnergySummaryPrompt',
  input: {
    schema: z.object({
      historicalData: PredictEnergyInputSchema,
      futurePredictions: z.array(
        z.object({
          timestamp: z.string(),
          predictedDemand: z.number(),
          predictedSupply: z.number(),
          riskLevel: z.string(),
        })
      ),
    }),
  },
  output: {
    schema: z.object({
      summary: z.string().describe('A concise professional analysis of grid trends, specifically focusing on demand spikes and load-shedding risks.')
    })
  },
  prompt: `You are an AI Grid Strategist for GridVerse X.
Analyze the following telemetry to predict demand spikes and supply stability.

Historical Context:
{{#each historicalData.history}}
- Time: {{{this.timestamp}}}, Demand: {{{this.demand}}} kWh, Supply: {{{this.supply}}} kWh
{{/each}}

Projected Grid Load:
{{#each futurePredictions}}
- Future Time: {{{this.timestamp}}}, Pred. Demand: {{{this.predictedDemand}}} kWh, Pred. Supply: {{{this.predictedSupply}}} kWh, Risk: {{{this.riskLevel}}}
{{/each}}

Identify the exact period where Demand is highest and explain if current Supply trends can meet it. Provide a strategy for the autonomous trading system to mitigate high-risk periods.`,
});

const predictEnergyDemandSupplyFlow = ai.defineFlow(
  {
    name: 'predictEnergyDemandSupplyFlow',
    inputSchema: PredictEnergyInputSchema,
    outputSchema: PredictEnergyOutputSchema,
  },
  async (input) => {
    const { futurePredictions } = await getEnergyPredictionsTool(input);

    const { output } = await predictEnergySummaryPrompt({
      historicalData: input,
      futurePredictions: futurePredictions,
    });

    return {
      futurePredictions: futurePredictions,
      summary: output?.summary || "Grid analysis unavailable. System monitoring active.",
    };
  }
);

export async function predictEnergyDemandSupply(
  input: PredictEnergyInput
): Promise<PredictEnergyOutput> {
  return predictEnergyDemandSupplyFlow(input);
}