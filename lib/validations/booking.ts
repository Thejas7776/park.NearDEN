import { z } from "zod";

export const createBookingSchema = z
  .object({
    listingId: z.string().min(1, "Listing ID is required"),
    startTime: z.coerce.date({
      message: "Select a valid start date and time",
    }),
    endTime: z.coerce.date({
      message: "Select a valid end date and time",
    }),
  })
  .refine((data) => data.endTime.getTime() > data.startTime.getTime(), {
    message: "End time must be after start time",
    path: ["endTime"],
  });

export const updateBookingStatusSchema = z.object({
  status: z.enum(["CONFIRMED", "REJECTED", "CANCELLED", "COMPLETED"]),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;
