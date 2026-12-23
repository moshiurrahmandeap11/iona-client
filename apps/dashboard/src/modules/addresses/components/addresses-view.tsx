"use client";

import { type AddressResponse, getErrorMessage } from "@iona/api-client";
import { useSession } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  EmptyState,
  Skeleton,
  toast,
} from "@iona/ui";
import { pickLang } from "@iona/utils";
import { Check, MapPin, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  useDeleteAddress,
  useMyAddresses,
  useSetDefaultAddress,
} from "../hooks/use-addresses";
import { AddressFormDialog } from "./address-form-dialog";

export function AddressesView() {
  const { locale } = useSession();
  const { data: addresses = [], isLoading, isError, refetch } = useMyAddresses();
  const setDefaultMutation = useSetDefaultAddress();
  const deleteMutation = useDeleteAddress();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AddressResponse | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AddressResponse | null>(null);

  const openAdd = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (address: AddressResponse) => {
    setEditing(address);
    setDialogOpen(true);
  };

  const handleSetDefault = async (id: string) => {
    try {
      await setDefaultMutation.mutateAsync(id);
      toast.success(
        pickLang("Default address updated", "ডিফল্ট ঠিকানা পরিবর্তন হয়েছে", locale),
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(pickLang("Address deleted", "ঠিকানা মুছে ফেলা হয়েছে", locale));
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#1F1A17]">
            {pickLang("Saved Addresses", "ঠিকানা", locale)}
          </h2>
          <p className="text-sm text-[#6F655E]">
            {pickLang(
              "Manage your delivery addresses and choose a default one.", "আপনার ডেলিভারি ঠিকানাগুলো পরিচালনা করুন এবং একটি ডিফল্ট ঠিকানা নির্বাচন করুন।", locale,
            )}
          </p>
        </div>
        <Button type="button" size="sm" onClick={openAdd}>
          <Plus size={15} />
          {pickLang("Add Address", "নতুন ঠিকানা", locale)}
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, idx) => (
            <Skeleton key={idx} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title={pickLang("Could not load addresses", "ঠিকানা লোড করা যায়নি", locale)}
          action={
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              {pickLang("Retry", "আবার চেষ্টা করুন", locale)}
            </Button>
          }
        />
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin size={22} />}
          title={pickLang("No saved addresses", "কোনো ঠিকানা সংরক্ষিত নেই", locale)}
          description={pickLang(
            "Add your home or office address for faster checkout.", "দ্রুত অর্ডার করতে আপনার বাসা বা অফিসের ঠিকানা যোগ করুন।", locale,
          )}
          action={
            <Button size="sm" onClick={openAdd}>
              <Plus size={15} />
              {pickLang("Add Address", "ঠিকানা যোগ করুন", locale)}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <Card
              key={address.id}
              className={
                address.is_default
                  ? "border-[#5B2333] bg-white"
                  : "border-[#E7E0D6] bg-white"
              }
            >
              <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-serif text-lg font-medium text-[#1F1A17]">
                        {address.label}
                      </span>
                      {address.is_default ? (
                        <Badge variant="brand">
                          <Check size={12} />
                          {pickLang("Default", "ডিফল্ট", locale)}
                        </Badge>
                      ) : null}
                    </div>
                  </div>

                  <p className="text-sm font-medium text-[#1F1A17]">
                    {address.recipient_name}
                  </p>
                  <p className="flex items-center gap-1.5 font-mono text-xs text-[#6F655E]">
                    <Phone size={12} />
                    {address.phone}
                  </p>
                  <p className="text-sm leading-relaxed text-[#4E453F]">
                    {address.address_line}
                    <br />
                    {address.area}, {address.district}, {address.division}
                  </p>
                  {address.landmark ? (
                    <p className="text-xs text-[#8E847C]">
                      {pickLang("Landmark: ", "পরিচিত স্থান: ", locale)}
                      {address.landmark}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E0D6] pt-3">
                  {!address.is_default ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={setDefaultMutation.isPending}
                      onClick={() => handleSetDefault(address.id)}
                      className="text-[#5B2333]"
                    >
                      {pickLang("Set default", "ডিফল্ট করুন", locale)}
                    </Button>
                  ) : (
                    <span className="text-xs text-[#8E847C]">
                      {pickLang("Primary delivery address", "প্রধান ডেলিভারি ঠিকানা", locale)}
                    </span>
                  )}

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => openEdit(address)}
                    >
                      <Pencil size={13} />
                      {pickLang("Edit", "সম্পাদনা", locale)}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setDeleteTarget(address)}
                      aria-label={pickLang("Delete address", "মুছুন", locale)}
                      className="text-[#9F2A34] hover:bg-[#FCEBEC]"
                    >
                      <Trash2 size={15} />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AddressFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={pickLang("Delete Address?", "ঠিকানা মুছে ফেলবেন?", locale)}
        description={
          deleteTarget
            ? pickLang(
                `Remove "${deleteTarget.label}" (${deleteTarget.district}) from your saved addresses?`, `"${deleteTarget.label}" (${deleteTarget.district}) ঠিকানাটি মুছে ফেলবেন?`, locale,
              )
            : undefined
        }
        confirmLabel={pickLang("Delete", "মুছে ফেলুন", locale)}
        cancelLabel={pickLang("Cancel", "বাতিল", locale)}
        destructive
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
