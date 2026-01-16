'use server';

import { generateTimesheet } from '@/ai/flows/generate-timesheets';
import type { GenerateTimesheetOutput } from '@/ai/flows/generate-timesheets';

type ActionResult = {
  data?: GenerateTimesheetOutput | null;
  error?: string | null;
}

export async function generateTimesheetAction({ employeeId }: { employeeId: string }): Promise<ActionResult> {
  if (!employeeId) {
    return { error: 'Employee ID is required.' };
  }

  // In a real app, you would fetch this data from your database.
  // Here we are using mock data for demonstration.
  const mockInput = {
    employeeId: employeeId,
    clockInTimes: [
      new Date('2024-07-29T09:01:00').toISOString(),
      new Date('2024-07-30T08:58:00').toISOString(),
      new Date('2024-07-31T09:05:00').toISOString(),
    ],
    clockOutTimes: [
      new Date('2024-07-29T17:32:00').toISOString(),
      new Date('2024-07-30T17:30:00').toISOString(),
      new Date('2024-07-31T18:02:00').toISOString(),
    ],
    typicalWorkPattern: 'Standard 9 AM to 5 PM with a 30-minute lunch break. Tends to work a bit late on Wednesdays.',
  };

  try {
    const output = await generateTimesheet(mockInput);
    return { data: output };
  } catch (error) {
    console.error('Error generating timesheet:', error);
    return { error: 'An unexpected error occurred while generating the timesheet.' };
  }
}
