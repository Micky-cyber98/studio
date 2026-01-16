// src/ai/flows/generate-timesheets.ts
'use server';
/**
 * @fileOverview AI-powered timesheet generation flow.
 *
 * - generateTimesheet - A function that generates a timesheet for an employee.
 * - GenerateTimesheetInput - The input type for the generateTimesheet function.
 * - GenerateTimesheetOutput - The return type for the generateTimesheet function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTimesheetInputSchema = z.object({
  employeeId: z.string().describe('The ID of the employee to generate the timesheet for.'),
  clockInTimes: z.array(z.string()).describe('Array of clock-in times in ISO format.'),
  clockOutTimes: z.array(z.string()).describe('Array of clock-out times in ISO format.'),
  typicalWorkPattern: z.string().optional().describe('Description of the employee\'s typical work pattern.'),
});
export type GenerateTimesheetInput = z.infer<typeof GenerateTimesheetInputSchema>;

const GenerateTimesheetOutputSchema = z.object({
  timesheetData: z.string().describe('Suggested timesheet data in JSON format.'),
});
export type GenerateTimesheetOutput = z.infer<typeof GenerateTimesheetOutputSchema>;

export async function generateTimesheet(input: GenerateTimesheetInput): Promise<GenerateTimesheetOutput> {
  return generateTimesheetFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTimesheetPrompt',
  input: {schema: GenerateTimesheetInputSchema},
  output: {schema: GenerateTimesheetOutputSchema},
  prompt: `You are an AI assistant specialized in generating timesheets for employees based on their clock-in/out data and typical work patterns.

  Analyze the provided clock-in and clock-out times and the employee's typical work pattern to generate a suggested timesheet in JSON format.

  Employee ID: {{{employeeId}}}
  Clock-in times: {{#each clockInTimes}}{{{this}}}, {{/each}}
  Clock-out times: {{#each clockOutTimes}}{{{this}}}, {{/each}}
  Typical work pattern: {{{typicalWorkPattern}}}

  Generate the timesheet data in JSON format. Include date, start time, end time, and any breaks taken.
  Make the timesheet as complete and accurate as possible, taking into account all available information.
  Ensure the JSON is valid and parsable.

  Timesheet JSON:
  `,
});

const generateTimesheetFlow = ai.defineFlow(
  {
    name: 'generateTimesheetFlow',
    inputSchema: GenerateTimesheetInputSchema,
    outputSchema: GenerateTimesheetOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
