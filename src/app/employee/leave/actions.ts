'use server';

import { z } from 'zod';

const leaveRequestSchema = z.object({
  leaveType: z.enum(['Vacation', 'Sick Leave', 'Personal']),
  startDate: z.date(),
  endDate: z.date(),
  reason: z.string().min(10),
});

type ActionResult = {
  success: boolean;
  error?: string | null;
}

export async function submitLeaveRequest(data: unknown): Promise<ActionResult> {
  const result = leaveRequestSchema.safeParse(data);

  if (!result.success) {
    return { success: false, error: "Invalid data provided." };
  }

  // In a real application, you would save this data to your database
  // and associate it with the currently logged-in user.
  console.log("New leave request received:", result.data);

  // Simulate a network delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Here you can add logic to check for conflicting dates, etc.
  
  return { success: true };
}
