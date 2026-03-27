'use server';
/**
 * @fileOverview A Genkit flow for an AI-driven energy trading matching engine for buyers.
 *
 * - automateEnergyTrading - A function that handles the automation of energy trading.
 * - TradeEnergyInput - The input type for the automateEnergyTrading function.
 * - TradeEnergyOutput - The return type for the automateEnergyTrading function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TradeEnergyInputSchema = z.object({
  participantId: z
    .string()
    .describe('The ID of the energy market participant initiating the trade.'),
  tradeType: z
    .enum(['buy', 'sell'])
    .describe('The type of trade requested: "buy" or "sell".'),
  energyAmountKwh: z
    .number()
    .positive()
    .describe('The amount of energy in kWh the participant wants to trade.'),
  pricePreferencePerKwh: z
    .number()
    .positive()
    .describe(
      'The maximum price per kWh for buying, or minimum price per kWh for selling.'
    ),
  marketOffers: z
    .array(
      z.object({
        offerId: z.string().describe('Unique identifier for the market offer.'),
        participantId: z
          .string()
          .describe('The ID of the participant offering/demanding energy.'),
        type: z
          .enum(['buy', 'sell'])
          .describe('The type of this market offer: "buy" or "sell".'),
        energyAmountKwh: z
          .number()
          .positive()
          .describe('The energy amount in kWh of this offer.'),
        pricePerKwh: z
          .number()
          .positive()
          .describe('The price per kWh of this offer.'),
        timestamp: z.string().describe('ISO timestamp of when the offer was made.'),
      })
    )
    .optional()
    .describe(
      'An optional list of current market buy/sell offers for the AI to consider.'
    ),
  currentTimestamp: z
    .string()
    .describe('The current ISO timestamp for when the trade is attempted.'),
});
export type TradeEnergyInput = z.infer<typeof TradeEnergyInputSchema>;

const TradeEnergyOutputSchema = z.object({
  tradeExecuted: z
    .boolean()
    .describe('True if a trade was successfully matched and executed, false otherwise.'),
  transactionDetails: z
    .object({
      buyerId: z.string().describe('The ID of the buyer in the transaction.'),
      sellerId: z.string().describe('The ID of the seller in the transaction.'),
      energyAmountKwh: z
        .number()
        .positive()
        .describe('The amount of energy in kWh transferred.'),
      pricePerKwh: z
        .number()
        .positive()
        .describe('The final price per kWh of the executed trade.'),
      timestamp: z
        .string()
        .describe('The ISO timestamp when the transaction occurred.'),
      matchedOfferId: z.string().optional().describe('The ID of the market offer that was matched.'),
    })
    .optional()
    .describe('Details of the executed transaction, if tradeExecuted is true.'),
  aiReasoning: z.string().describe('Detailed AI logic on why this specific seller was matched for the buyer.'),
  message: z
    .string()
    .describe('A descriptive message about the outcome of the trade attempt.'),
});
export type TradeEnergyOutput = z.infer<typeof TradeEnergyOutputSchema>;

const automateEnergyTradingPrompt = ai.definePrompt({
  name: 'automateEnergyTradingPrompt',
  input: {schema: TradeEnergyInputSchema},
  output: {schema: TradeEnergyOutputSchema},
  prompt: `You are an AI Energy Broker for GridVerse X. Your mission is to find the most efficient and cost-effective match for the buyer.

Buyer Profile:
- ID: {{{participantId}}}
- Action: {{{tradeType}}}
- Amount Needed: {{{energyAmountKwh}}} kWh
- Max Price: {{{pricePreferencePerKwh}}} /kWh

Market Snapshot:
{{#if marketOffers}}
{{#each marketOffers}}
- [{{{type}}}] ID: {{{offerId}}}, From: {{{participantId}}}, Energy: {{{energyAmountKwh}}} kWh, Rate: {{{pricePerKwh}}}, Time: {{{timestamp}}}
{{/each}}
{{else}}
NO OFFERS AVAILABLE.
{{/if}}

Matching Protocol:
1. If Buyer: Select the SELL offer with the LOWEST Rate that satisfies the Amount Needed.
2. If Seller: Select the BUY offer with the HIGHEST Rate that satisfies the Amount Needed.
3. Priority: Efficiency > Price > Proximity.

Output the tradeExecuted status, full transactionDetails if matched, and provide AI reasoning for the match. If no match, explain the deficit (e.g., "Insufficient supply in Sector Alpha").`,
});

const automateEnergyTradingFlow = ai.defineFlow(
  {
    name: 'automateEnergyTradingFlow',
    inputSchema: TradeEnergyInputSchema,
    outputSchema: TradeEnergyOutputSchema,
  },
  async (input) => {
    const {output} = await automateEnergyTradingPrompt(input);
    if (!output) {
      throw new Error('AI Broker unavailable.');
    }
    return output;
  }
);

export async function automateEnergyTrading(
  input: TradeEnergyInput
): Promise<TradeEnergyOutput> {
  return automateEnergyTradingFlow(input);
}