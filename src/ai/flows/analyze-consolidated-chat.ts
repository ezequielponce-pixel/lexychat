'use server';

/**
 * @fileOverview Analyzes a consolidated chat using AI to identify key topics and insights.
 *
 * - analyzeConsolidatedChat - A function that analyzes the consolidated chat.
 * - AnalyzeConsolidatedChatInput - The input type for the analyzeConsolidatedChat function.
 * - AnalyzeConsolidatedChatOutput - The return type for the analyzeConsolidatedChat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeConsolidatedChatInputSchema = z.object({
  consolidatedChat: z
    .string()
    .describe("The consolidated chat text to analyze."),
});
export type AnalyzeConsolidatedChatInput = z.infer<typeof AnalyzeConsolidatedChatInputSchema>;

const AnalyzeConsolidatedChatOutputSchema = z.object({
  analysisResult: z.string().describe("The AI analysis result of the consolidated chat."),
});
export type AnalyzeConsolidatedChatOutput = z.infer<typeof AnalyzeConsolidatedChatOutputSchema>;

export async function analyzeConsolidatedChat(
  input: AnalyzeConsolidatedChatInput
): Promise<AnalyzeConsolidatedChatOutput> {
  return analyzeConsolidatedChatFlow(input);
}

const analyzeConsolidatedChatPrompt = ai.definePrompt({
  name: 'analyzeConsolidatedChatPrompt',
  input: {schema: AnalyzeConsolidatedChatInputSchema},
  output: {schema: AnalyzeConsolidatedChatOutputSchema},
  prompt: `You are an AI assistant specializing in analyzing chat conversations to identify key topics, legal issues, and other relevant insights. Analyze the following consolidated chat text and provide a summary of the main themes and important points in the conversation. Focus on extracting information that could be relevant for legal or thematic patterns.

Consolidated Chat:
{{{consolidatedChat}}}

Analysis Result:`,
});

const analyzeConsolidatedChatFlow = ai.defineFlow(
  {
    name: 'analyzeConsolidatedChatFlow',
    inputSchema: AnalyzeConsolidatedChatInputSchema,
    outputSchema: AnalyzeConsolidatedChatOutputSchema,
  },
  async input => {
    const {output} = await analyzeConsolidatedChatPrompt(input);
    return output!;
  }
);
