"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { addressSchema, type AddressFormValues } from "@/schemas/address.schema";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormField } from "./form-field";

interface AddressFormProps {
  defaultValues?: Partial<AddressFormValues>;
  submitLabel?: string;
  showDefaultToggle?: boolean;
  onCancel?: () => void;
  onSubmit: (values: AddressFormValues) => Promise<void> | void;
}

/**
 * Reusable RHF + Zod validated address form shared across checkout and customer address book.
 */
export function AddressForm({
  defaultValues,
  submitLabel = "Save Address",
  showDefaultToggle = true,
  onCancel,
  onSubmit,
}: AddressFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: defaultValues?.label ?? "Home",
      fullName: defaultValues?.fullName ?? "",
      phone: defaultValues?.phone ?? "",
      line1: defaultValues?.line1 ?? "",
      line2: defaultValues?.line2 ?? "",
      city: defaultValues?.city ?? "",
      state: defaultValues?.state ?? "",
      postalCode: defaultValues?.postalCode ?? "",
      country: defaultValues?.country ?? "IN",
      isDefault: defaultValues?.isDefault ?? false,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="addr-label"
          label="Address label"
          error={errors.label?.message}
        >
          <Input
            id="addr-label"
            placeholder="Home / Studio"
            aria-invalid={Boolean(errors.label)}
            {...register("label")}
          />
        </FormField>

        <FormField
          id="addr-fullname"
          label="Recipient full name"
          error={errors.fullName?.message}
        >
          <Input
            id="addr-fullname"
            autoComplete="name"
            placeholder="Alex Morgan"
            aria-invalid={Boolean(errors.fullName)}
            {...register("fullName")}
          />
        </FormField>
      </div>

      <FormField
        id="addr-phone"
        label="Phone number"
        error={errors.phone?.message}
      >
        <Input
          id="addr-phone"
          type="tel"
          autoComplete="tel"
          placeholder="+1 (555) 234-5678"
          aria-invalid={Boolean(errors.phone)}
          {...register("phone")}
        />
      </FormField>

      <FormField
        id="addr-line1"
        label="Street address"
        error={errors.line1?.message}
      >
        <Input
          id="addr-line1"
          autoComplete="address-line1"
          placeholder="742 Evergreen Terrace"
          aria-invalid={Boolean(errors.line1)}
          {...register("line1")}
        />
      </FormField>

      <FormField
        id="addr-line2"
        label="Apartment, suite, etc. (optional)"
        error={errors.line2?.message}
      >
        <Input
          id="addr-line2"
          autoComplete="address-line2"
          placeholder="Apt 4B"
          {...register("line2")}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-3">
        <FormField id="addr-city" label="City" error={errors.city?.message}>
          <Input
            id="addr-city"
            autoComplete="address-level2"
            placeholder="Portland"
            aria-invalid={Boolean(errors.city)}
            {...register("city")}
          />
        </FormField>

        <FormField
          id="addr-state"
          label="State / Region"
          error={errors.state?.message}
        >
          <Input
            id="addr-state"
            autoComplete="address-level1"
            placeholder="OR"
            aria-invalid={Boolean(errors.state)}
            {...register("state")}
          />
        </FormField>

        <FormField
          id="addr-postal"
          label="Postal code"
          error={errors.postalCode?.message}
        >
          <Input
            id="addr-postal"
            autoComplete="postal-code"
            placeholder="97205"
            aria-invalid={Boolean(errors.postalCode)}
            {...register("postalCode")}
          />
        </FormField>
      </div>

      <FormField
        id="addr-country"
        label="Country code (ISO)"
        hint="e.g. IN, US, GB"
        error={errors.country?.message}
      >
        <Input
          id="addr-country"
          autoComplete="country"
          placeholder="IN"
          maxLength={3}
          aria-invalid={Boolean(errors.country)}
          {...register("country")}
        />
      </FormField>

      {showDefaultToggle ? (
        <div className="flex items-center gap-2.5 pt-1">
          <Controller
            control={control}
            name="isDefault"
            render={({ field }) => (
              <Checkbox
                id="addr-default"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
              />
            )}
          />
          <Label
            htmlFor="addr-default"
            className="cursor-pointer text-sm font-normal"
          >
            Set as default shipping address
          </Label>
        </div>
      ) : null}

      <div className="flex flex-wrap justify-end gap-2.5 pt-2">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Saving...
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}
