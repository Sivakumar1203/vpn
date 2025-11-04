'use server';

/**
 * @fileOverview Summarizes threat log entries to provide admins with a quick understanding of the threat and recommended actions.
 *
 * - summarizeThreatLog - A function that summarizes a given threat log entry.
 * - SummarizeThreatLogInput - The input type for the summarizeThreatLog function.
 * - SummarizeThreatLogOutput - The return type for the summarizeThreatLog function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeThreatLogInputSchema = z.object({
  type: z.string().describe('The type of the threat.'),
  message: z.string().describe('A detailed message about the threat.'),
  severity: z.number().describe('The severity level of the threat (1-10).'),
  time: z.string().describe('The timestamp of when the threat was detected.'),
});
export type SummarizeThreatLogInput = z.infer<typeof SummarizeThreatLogInputSchema>;

const SummarizeThreatLogOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the threat log entry.'),
  recommendedAction: z
    .string()
    .describe('A recommended action to take based on the threat.'),
});
export type SummarizeThreatLogOutput = z.infer<typeof SummarizeThreatLogOutputSchema>;

export async function summarizeThreatLog(
  input: SummarizeThreatLogInput
): Promise<SummarizeThreatLogOutput> {
  return summarizeThreatLogFlow(input);
}

const summarizeThreatLogPrompt = ai.definePrompt({
  name: 'summarizeThreatLogPrompt',
  input: {schema: SummarizeThreatLogInputSchema},
  output: {schema: SummarizeThreatLogOutputSchema},
  prompt: `You are an AI assistant helping a network administrator understand security threats.

  Summarize the following threat log entry and suggest a recommended action.

  Threat Type: {{{type}}}
  Message: {{{message}}}
  Severity: {{{severity}}}
  Time: {{{time}}}

  Summary:
  Recommended Action: `,
});

const summarizeThreatLogFlow = ai.defineFlow(
  {
    name: 'summarizeThreatLogFlow',
    inputSchema: SummarizeThreatLogInputSchema,
    outputSchema: SummarizeThreatLogOutputSchema,
  },
  async input => {
    const {output} = await summarizeThreatLogPrompt(input);
    return output!;
  }
);
