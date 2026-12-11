
import { z } from "zod";

export const createListingSchema = z.object({
  // Generated automatically by the application.
  title: z
    .string()
    .trim()
    .min(5, "Parking title is required")
    .max(100, "Title cannot exceed 100 characters"),

  // Optional: homeowners don't need to write a description.
  description: z
    .string()
    .trim()
    .max(1000, "Description cannot exceed 1000 characters")
    .optional(),

  parkingType: z.enum(["OPEN", "COVERED", "GARAGE", "PRIVATE_SLOT"]),

  vehicleTypes: z
    .array(z.enum(["BIKE", "CAR", "SUV", "OTHER"]))
    .min(1, "Select at least one vehicle type"),

  hourlyPrice: z.coerce
    .number()
    .positive("Hourly price must be greater than zero")
    .max(50000, "Hourly price is too high")
    .optional()
    .nullable(),

  dailyPrice: z.coerce
    .number()
    .positive("Daily price must be greater than zero")
    .max(100000, "Daily price is too high"),

  exactAddress: z
    .string()
    .trim()
    .min(10, "Enter a complete address")
    .max(300, "Address cannot exceed 300 characters"),

  cityId: z.string().min(1, "Select a city"),

  localityId: z.string().optional(),

  latitude: z.coerce.number().min(-90).max(90),

  longitude: z.coerce.number().min(-180).max(180),
});

export const updateListingSchema = z
  .object({
    status: z.enum(["APPROVED", "PAUSED"]).optional(),
    dailyPrice: z.coerce
      .number()
      .positive("Daily price must be greater than zero")
      .max(100000, "Daily price is too high")
      .optional(),
    hourlyPrice: z.coerce
      .number()
      .positive("Hourly price must be greater than zero")
      .max(50000, "Hourly price is too high")
      .nullable()
      .optional(),
  })
  .refine(
    (data) =>
      data.status !== undefined ||
      data.dailyPrice !== undefined ||
      data.hourlyPrice !== undefined,
    { message: "Provide at least one field to update" }
  );

export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
