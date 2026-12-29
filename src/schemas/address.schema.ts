import { z } from "zod";

export const addressSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1, "Enter an address label (e.g., Home).")
    .max(50),
  fullName: z.string().trim().min(2, "Enter the recipient's full name.").max(100),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid contact phone number.")
    .max(20),
  line1: z.string().trim().min(3, "Enter street address.").max(200),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(2, "Enter city.").max(100),
  state: z.string().trim().min(2, "Enter state or province.").max(100),
  postalCode: z.string().trim().min(3, "Enter postal code.").max(20),
  country: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2,3}$/, "Use a 2-letter ISO country code (e.g., IN, US, GB)."),
  isDefault: z.boolean(),
});

export type AddressFormValues = z.infer<typeof addressSchema>;
