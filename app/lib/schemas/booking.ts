import { z } from "zod";

export const bookingSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
  design: z.string(),
  visitDate: z.string().min(1, "Choose a date"),
  notes: z.string().max(500, "Keep notes under 500 characters"),
});
export type Booking = z.infer<typeof bookingSchema>;
