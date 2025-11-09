'use server';

/**
 * @fileOverview An AI agent that suggests smart replies based on the content of messages.
 *
 * - suggestSmartReplies - A function that generates smart reply suggestions for a given message.
 * - SmartReplyInput - The input type for the suggestSmartReplies function.
 * - SmartReplyOutput - The return type for the suggestSmartReplies function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartReplyInputSchema = z.object({
  messageContent: z.string().describe('The content of the message to generate smart replies for.'),
});
export type SmartReplyInput = z.infer<typeof SmartReplyInputSchema>;

const SmartReplyOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('An array of suggested smart replies.'),
});
export type SmartReplyOutput = z.infer<typeof SmartReplyOutputSchema>;

export async function suggestSmartReplies(input: SmartReplyInput): Promise<SmartReplyOutput> {
  return smartReplyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartReplyPrompt',
  input: {schema: SmartReplyInputSchema},
  output: {schema: SmartReplyOutputSchema},
  prompt: `You are a helpful assistant that suggests smart replies for a given message.

  Given the following message, suggest three short replies that the user could send.

  Message: {{{messageContent}}}

  Your suggestions should be no more than 10 words each.
  Format the response as a JSON array of strings.`,
});

const smartReplyFlow = ai.defineFlow(
  {
    name: 'smartReplyFlow',
    inputSchema: SmartReplyInputSchema,
    outputSchema: SmartReplyOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
