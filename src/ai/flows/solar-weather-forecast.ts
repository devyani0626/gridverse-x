'use server';
/**
 * @fileOverview A Genkit flow for predicting solar energy production based on weather patterns.
 *
 * - predictSolarOutput - A function that handles the solar output prediction process.
 * - SolarForecastInput - The input type for the predictSolarOutput function.
 * - SolarForecastOutput - The return type for the predictSolarOutput function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SolarForecastInputSchema = z.object({
  region: z.string().describe('The name of the grid region (e.g., "Sector Alpha").'),
  currentWeather: z.object({
    condition: z.string().describe('Current sky condition (Clear, Cloudy, Rainy).'),
    cloudCoverPercentage: z.number().min(0).max(100),
    temperatureCelsius: z.number(),
    uvIndex: z.number(),
  }),
});
export type SolarForecastInput = z.infer<typeof SolarForecastInputSchema>;

const SolarForecastOutputSchema = z.object({
  hourlyForecast: z.array(
    z.object({
      hour: z.string(),
      predictedOutputKw: z.number(),
      efficiencyRating: z.number().describe('Percentage of max capacity.'),
    })
  ).describe('6-hour solar production forecast.'),
  aiInsight: z.string().describe('Strategic advice for the energy broker based on solar trends.'),
  isStorageRecommended: z.boolean(),
});
export type SolarForecastOutput = z.infer<typeof SolarForecastOutputSchema>;

const solarForecastPrompt = ai.definePrompt({
  name: 'solarForecastPrompt',
  input: { schema: SolarForecastInputSchema },
  output: { schema: SolarForecastOutputSchema },
  prompt: `You are the Solar Operations Intelligence for GridVerse X.
Analyze the weather conditions for {{{region}}} to predict solar panel efficiency.

Weather Snapshot:
- Condition: {{{currentWeather.condition}}}
- Cloud Cover: {{{currentWeather.cloudCoverPercentage}}}%
- UV Index: {{{currentWeather.uvIndex}}}
- Temp: {{{currentWeather.temperatureCelsius}}}°C

Calculate the 6-hour production curve. If clouds are increasing, recommend battery storage preservation. If clear skies are ahead, recommend aggressive energy selling in the P2P market. Provide a brief strategic insight for the grid operator.`,
});

const solarForecastFlow = ai.defineFlow(
  {
    name: 'solarForecastFlow',
    inputSchema: SolarForecastInputSchema,
    outputSchema: SolarForecastOutputSchema,
  },
  async (input) => {
    const { output } = await solarForecastPrompt(input);
    if (!output) throw new Error('Solar AI engine failed to respond.');
    return output;
  }
);

export async function predictSolarOutput(
  input: SolarForecastInput
): Promise<SolarForecastOutput> {
  return solarForecastFlow(input);
}
