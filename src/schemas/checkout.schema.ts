import { z } from "zod";
import { addressSchema } from "./address.schema";

export const checkoutSchema = z.object({
  shippingAddress: addressSchema.omit({ isDefault: true }),
  deliveryMethod: z.enum(["standard", "express", "overnight", "digital"]),
  paymentPlaceholderAccepted: z.boolean().refine((val) => val === true, {
    message:
      "Confirm the payment integration notice before placing this preview order.",
  }),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
