import { z } from "zod";

export const REPORT_REASONS = [
  { value: "INCORRECT_LOCATION", label: "Incorrect or misleading location" },
  { value: "UNSAFE_OR_INACCESSIBLE", label: "Unsafe or inaccessible spot" },
  { value: "MISLEADING_PRICING", label: "Inaccurate pricing details" },
  { value: "UNAVAILABLE_SPACE", label: "Space is no longer available" },
  { value: "OTHER", label: "Other issue" },
] as const;

export const createReportSchema = z.object({
  listingId: z.string().min(1, "Listing ID is required"),
  reason: z.enum([
    "INCORRECT_LOCATION",
    "UNSAFE_OR_INACCESSIBLE",
    "MISLEADING_PRICING",
    "UNAVAILABLE_SPACE",
    "OTHER",
  ]),
  description: z
    .string()
    .trim()
    .max(500, "Details cannot exceed 500 characters")
    .optional()
    .transform((value) => value || undefined),
});

export const moderateListingSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED", "PAUSED"]),
});

export const resolveReportSchema = z.object({
  status: z.enum(["RESOLVED", "DISMISSED"]),
  pauseListing: z.boolean().optional().default(false),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type ModerateListingInput = z.infer<typeof moderateListingSchema>;
export type ResolveReportInput = z.infer<typeof resolveReportSchema>;
