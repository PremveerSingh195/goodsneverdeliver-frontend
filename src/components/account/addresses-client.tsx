"use client";

import { useState } from "react";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { AddressFormValues } from "@/schemas/address.schema";
import {
  useCreateAddressMutation,
  useDeleteAddressMutation,
  useGetAddressesQuery,
  useUpdateAddressMutation,
} from "@/services/api/userApi";
import type { Address } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common/empty-state";
import { AddressForm } from "@/components/forms/address-form";

export function AddressesClient() {
  const { data: addresses = [], isLoading } = useGetAddressesQuery();
  const [createAddress] = useCreateAddressMutation();
  const [updateAddress] = useUpdateAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  function openCreate() {
    setEditingAddress(null);
    setDialogOpen(true);
  }

  function openEdit(address: Address) {
    setEditingAddress(address);
    setDialogOpen(true);
  }

  async function handleSave(values: AddressFormValues) {
    try {
      if (editingAddress) {
        await updateAddress({ id: editingAddress.id, ...values }).unwrap();
        toast.success("Address updated.");
      } else {
        await createAddress(values).unwrap();
        toast.success("Address saved.");
      }
      setDialogOpen(false);
      setEditingAddress(null);
    } catch {
      toast.error("Unable to save address.");
    }
  }

  async function handleSetDefault(address: Address) {
    try {
      await updateAddress({ ...address, isDefault: true }).unwrap();
      toast.success(`${address.label} set as default address.`);
    } catch {
      toast.error("Unable to update default address.");
    }
  }

  async function handleDelete(address: Address) {
    try {
      await deleteAddress(address.id).unwrap();
      toast.success("Address removed.");
    } catch {
      toast.error("Unable to remove address.");
    }
  }

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-44 rounded-xl" />
        <Skeleton className="h-44 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Saved Addresses
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage shipping destinations for streamlined checkout.
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          Add Address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No saved addresses yet"
          description="Save a home or studio address for faster delivery selection during checkout."
          actionLabel="Add First Address"
          onAction={openCreate}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <article
              key={addr.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border/80 bg-card p-5"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{addr.label}</span>
                  {addr.isDefault ? (
                    <Badge variant="secondary">Default</Badge>
                  ) : null}
                </div>
                <p className="text-sm font-medium">{addr.fullName}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {addr.line1}
                  {addr.line2 ? `, ${addr.line2}` : ""}
                  <br />
                  {addr.city}, {addr.state} {addr.postalCode}
                  <br />
                  {addr.country} · {addr.phone}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => openEdit(addr)}
                >
                  <Pencil className="size-3" aria-hidden="true" />
                  Edit
                </Button>
                {!addr.isDefault ? (
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => void handleSetDefault(addr)}
                  >
                    Set Default
                  </Button>
                ) : null}
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={() => void handleDelete(addr)}
                  className="ml-auto text-muted-foreground hover:text-destructive"
                  aria-label={`Delete ${addr.label}`}
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingAddress ? "Edit Address" : "Add New Address"}
            </DialogTitle>
            <DialogDescription>
              Saved addresses sync directly with your checkout options.
            </DialogDescription>
          </DialogHeader>
          <AddressForm
            defaultValues={editingAddress ?? undefined}
            submitLabel={editingAddress ? "Save Changes" : "Save Address"}
            onCancel={() => setDialogOpen(false)}
            onSubmit={handleSave}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
