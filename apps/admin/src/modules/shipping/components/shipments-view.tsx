"use client";

import { PageHeader } from "@/modules/shell";
import type {
  ShipmentRead,
  ShipmentStatus,
  ShippingZoneRead,
} from "@iona/api-client";
import { Can, useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  CopyButton,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  Input,
  Label,
  Pagination,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  StatusBadge,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  getStatusLabel,
} from "@iona/ui";
import {
  formatDateTime,
  formatMoney,
  parseTakaToPoisha,
  pickLang,
  poishaToTaka,
} from "@iona/utils";
import {
  ExternalLink,
  MapPin,
  Pencil,
  Plus,
  PlusCircle,
  Trash2,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  useAddShipmentEvent,
  useCreateShippingZone,
  useDeleteShippingZone,
  useShipmentsList,
  useShippingZones,
  useUpdateShipment,
  useUpdateShippingZone,
} from "../hooks/use-shipping";

const SHIPMENT_STATUSES: ShipmentStatus[] = [
  "ready",
  "in_transit",
  "on_hold",
  "delivered",
  "partial_delivered",
  "returned",
];

interface ZoneFormState {
  id?: string;
  name: string;
  name_bn: string;
  districts: string;
  chargeTaka: string;
  estimated_days: string;
  estimated_days_bn: string;
  sort_order: string;
  is_active: boolean;
}

const EMPTY_ZONE: ZoneFormState = {
  name: "",
  name_bn: "",
  districts: "",
  chargeTaka: "120",
  estimated_days: "2-4 days",
  estimated_days_bn: "২-৪ দিন",
  sort_order: "0",
  is_active: true,
};

export function ShipmentsView() {
  const { locale } = useLocale();
  const [tab, setTab] = useState("shipments");
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [courierSearch, setCourierSearch] = useState("");

  // Shipment update modal
  const [editShipment, setEditShipment] = useState<ShipmentRead | null>(null);
  const [sCourier, setSCourier] = useState("");
  const [sTrackingCode, setSTrackingCode] = useState("");
  const [sTrackingUrl, setSTrackingUrl] = useState("");
  const [sFeeTaka, setSFeeTaka] = useState("");
  const [sStatus, setSStatus] = useState<ShipmentStatus>("in_transit");
  const [sNote, setSNote] = useState("");

  // Timeline event modal
  const [eventShipment, setEventShipment] = useState<ShipmentRead | null>(null);
  const [eStatus, setEStatus] = useState<ShipmentStatus>("in_transit");
  const [eMessage, setEMessage] = useState("");

  // Zones CRUD modal
  const [zoneModalOpen, setZoneModalOpen] = useState(false);
  const [zoneForm, setZoneForm] = useState<ZoneFormState>(EMPTY_ZONE);
  const [deleteZoneTarget, setDeleteZoneTarget] = useState<ShippingZoneRead | null>(null);

  const { data: shipmentsData, isLoading: loadingShipments } = useShipmentsList({
    status: statusFilter === "all" ? undefined : statusFilter,
    courier_name: courierSearch.trim() || undefined,
    page,
  });
  const { data: zones = [], isLoading: loadingZones } = useShippingZones();

  const updateShipment = useUpdateShipment();
  const addEvent = useAddShipmentEvent();
  const createZone = useCreateShippingZone();
  const updateZone = useUpdateShippingZone();
  const deleteZone = useDeleteShippingZone();

  const shipments = shipmentsData?.items ?? [];

  const openEditShipment = (s: ShipmentRead) => {
    setEditShipment(s);
    setSCourier(s.courier_name);
    setSTrackingCode(s.tracking_code ?? "");
    setSTrackingUrl(s.tracking_url ?? "");
    setSFeeTaka(String(poishaToTaka(s.delivery_fee)));
    setSStatus(s.status as ShipmentStatus);
    setSNote(s.note ?? "");
  };

  const handleSaveShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editShipment) return;
    await updateShipment.mutateAsync({
      shipmentId: editShipment.id,
      body: {
        courier_name: sCourier.trim() || null,
        tracking_code: sTrackingCode.trim() || null,
        tracking_url: sTrackingUrl.trim() || null,
        delivery_fee: sFeeTaka.trim() ? parseTakaToPoisha(sFeeTaka) : null,
        status: sStatus,
        note: sNote.trim() || null,
      },
    });
    setEditShipment(null);
  };

  const openEventModal = (s: ShipmentRead) => {
    setEventShipment(s);
    setEStatus(s.status as ShipmentStatus);
    setEMessage("");
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventShipment || !eMessage.trim()) return;
    await addEvent.mutateAsync({
      shipmentId: eventShipment.id,
      body: {
        status: eStatus,
        message: eMessage.trim(),
      },
    });
    setEventShipment(null);
  };

  const openCreateZone = () => {
    setZoneForm(EMPTY_ZONE);
    setZoneModalOpen(true);
  };

  const openEditZone = (z: ShippingZoneRead) => {
    setZoneForm({
      id: z.id,
      name: z.name,
      name_bn: z.name_bn,
      districts: (z.districts ?? []).join(", "),
      chargeTaka: String(poishaToTaka(z.charge)),
      estimated_days: z.estimated_days,
      estimated_days_bn: z.estimated_days_bn,
      sort_order: String(z.sort_order),
      is_active: z.is_active,
    });
    setZoneModalOpen(true);
  };

  const handleSaveZone = async (e: React.FormEvent) => {
    e.preventDefault();
    const charge = parseTakaToPoisha(zoneForm.chargeTaka) ?? 0;
    const districts = zoneForm.districts
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const payload = {
      name: zoneForm.name.trim(),
      name_bn: zoneForm.name_bn.trim(),
      districts,
      charge,
      estimated_days: zoneForm.estimated_days.trim(),
      estimated_days_bn: zoneForm.estimated_days_bn.trim(),
      sort_order: Number(zoneForm.sort_order) || 0,
      is_active: zoneForm.is_active,
    };
    if (zoneForm.id) {
      await updateZone.mutateAsync({ zoneId: zoneForm.id, body: payload });
    } else {
      await createZone.mutateAsync(payload);
    }
    setZoneModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={pickLang("Shipments & Delivery Zones", "শিপমেন্ট ও ডেলিভারি জোন", locale)}
        description={pickLang(
          "Manage manual courier parcels, tracking timeline events, and Netrokona shipping zone charges.",
          "ম্যানুয়াল কুরিয়ার পার্সেল, ট্র্যাকিং ইভেন্ট এবং নেত্রকোনাভিত্তিক ডেলিভারি জোনের চার্জ পরিচালনা করুন।",
          locale,
        )}
      />

      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="shipments">
            {pickLang("Courier Shipments", "কুরিয়ার শিপমেন্ট", locale)}
          </TabsTrigger>
          <TabsTrigger value="zones">
            {pickLang("Shipping Zones", "ডেলিভারি জোন", locale)}
          </TabsTrigger>
        </TabsList>

        {/* Shipments List */}
        <TabsContent value="shipments" className="space-y-4">
          <Card className="p-4">
            <div className="flex flex-wrap gap-3">
              <Input
                value={courierSearch}
                onChange={(e) => {
                  setCourierSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={pickLang(
                  "Filter by courier name…",
                  "কুরিয়ারের নাম লিখুন…",
                  locale,
                )}
                className="max-w-xs"
              />
              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {pickLang("All statuses", "সব স্ট্যাটাস", locale)}
                  </SelectItem>
                  {SHIPMENT_STATUSES.map((st) => (
                    <SelectItem key={st} value={st}>
                      {getStatusLabel(st, "shipment", locale)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </Card>

          <Card className="overflow-hidden">
            {loadingShipments ? (
              <div className="space-y-3 p-5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : shipments.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<Truck size={20} />}
                  title={pickLang("No shipments yet", "কোনো শিপমেন্ট নেই", locale)}
                  description={pickLang(
                    "Ship an order from the order detail page to see it here.",
                    "অর্ডারের বিস্তারিত পেজ থেকে কুরিয়ারে পাঠালে এখানে দেখা যাবে।",
                    locale,
                  )}
                />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{pickLang("Order", "অর্ডার", locale)}</TableHead>
                    <TableHead>{pickLang("Courier", "কুরিয়ার", locale)}</TableHead>
                    <TableHead>{pickLang("Tracking", "ট্র্যাকিং", locale)}</TableHead>
                    <TableHead>{pickLang("Status", "স্ট্যাটাস", locale)}</TableHead>
                    <TableHead className="text-right">{pickLang("COD", "COD", locale)}</TableHead>
                    <TableHead className="text-right">{pickLang("Fee", "চার্জ", locale)}</TableHead>
                    <TableHead>{pickLang("Updated", "আপডেট", locale)}</TableHead>
                    <TableHead className="text-right">{pickLang("Actions", "অ্যাকশন", locale)}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shipments.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>
                        <Link
                          href={`/orders/${s.order_id}`}
                          className="font-mono text-xs font-medium text-[#5B2333] hover:underline"
                        >
                          {s.order_id.slice(0, 8)}…
                        </Link>
                      </TableCell>
                      <TableCell className="font-medium text-sm">{s.courier_name}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-xs">
                          {s.tracking_code ? (
                            <>
                              <span className="font-mono">{s.tracking_code}</span>
                              <CopyButton
                                value={s.tracking_code}
                                size="icon-sm"
                                variant="ghost"
                                locale={locale}
                              />
                            </>
                          ) : (
                            "—"
                          )}
                          {s.tracking_url ? (
                            <a
                              href={s.tracking_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#5B2333]"
                            >
                              <ExternalLink size={12} />
                            </a>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={s.status} domain="shipment" locale={locale} />
                      </TableCell>
                      <TableCell className="text-right text-xs tabular-nums">
                        {formatMoney(s.cod_amount, { locale })}
                      </TableCell>
                      <TableCell className="text-right text-xs text-[#6F655E] tabular-nums">
                        {formatMoney(s.delivery_fee, { locale })}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-[#6F655E]">
                        {formatDateTime(s.updated_at, locale)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Can permission="shipment:update">
                          <div className="flex justify-end gap-1.5">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => openEditShipment(s)}
                            >
                              <Pencil size={13} />
                              {pickLang("Update", "আপডেট", locale)}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEventModal(s)}
                            >
                              <PlusCircle size={13} />
                              {pickLang("Event", "ইভেন্ট", locale)}
                            </Button>
                          </div>
                        </Can>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>

          {shipmentsData && shipmentsData.total_pages > 1 ? (
            <Pagination
              page={page}
              totalPages={shipmentsData.total_pages}
              totalItems={shipmentsData.total}
              onPageChange={setPage}
              locale={locale}
            />
          ) : null}
        </TabsContent>

        {/* Shipping Zones CRUD */}
        <TabsContent value="zones" className="space-y-4">
          <div className="flex justify-end">
            <Can permission="shipment:update">
              <Button size="sm" onClick={openCreateZone}>
                <Plus size={15} />
                {pickLang("Add Shipping Zone", "নতুন জোন যোগ করুন", locale)}
              </Button>
            </Can>
          </div>

          <Card className="overflow-hidden">
            {loadingZones ? (
              <div className="space-y-3 p-5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : zones.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<MapPin size={20} />}
                  title={pickLang("No shipping zones", "কোনো ডেলিভারি জোন নেই", locale)}
                />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{pickLang("Zone Name", "জোনের নাম", locale)}</TableHead>
                    <TableHead>{pickLang("Districts", "জেলাসমূহ", locale)}</TableHead>
                    <TableHead>{pickLang("Est. Time", "আনুমানিক সময়", locale)}</TableHead>
                    <TableHead className="text-right">{pickLang("Charge", "চার্জ", locale)}</TableHead>
                    <TableHead>{pickLang("Status", "অবস্থা", locale)}</TableHead>
                    <TableHead className="text-right">{pickLang("Actions", "অ্যাকশন", locale)}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {zones.map((z) => (
                    <TableRow key={z.id}>
                      <TableCell>
                        <div className="font-medium text-[#1F1A17]">{z.name_bn}</div>
                        <div className="text-xs text-[#6F655E]">{z.name}</div>
                      </TableCell>
                      <TableCell className="max-w-xs text-xs text-[#6F655E]">
                        {(z.districts ?? []).length > 0
                          ? (z.districts ?? []).join(", ")
                          : pickLang("All other districts", "অন্যান্য সব জেলা", locale)}
                      </TableCell>
                      <TableCell className="text-xs text-[#4D443E]">
                        {pickLang(z.estimated_days, z.estimated_days_bn, locale)}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatMoney(z.charge, { locale })}
                      </TableCell>
                      <TableCell>
                        <Badge variant={z.is_active ? "success" : "default"}>
                          {z.is_active
                            ? pickLang("Active", "সক্রিয়", locale)
                            : pickLang("Inactive", "নিষ্ক্রিয়", locale)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Can permission="shipment:update">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => openEditZone(z)}
                              aria-label={pickLang("Edit zone", "সম্পাদনা", locale)}
                            >
                              <Pencil size={14} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => setDeleteZoneTarget(z)}
                              aria-label={pickLang("Delete zone", "মুছুন", locale)}
                            >
                              <Trash2 size={14} className="text-[#9F2A34]" />
                            </Button>
                          </div>
                        </Can>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </TabsContent>
      </Tabs>

      {/* Update Shipment Modal */}
      <Dialog open={Boolean(editShipment)} onOpenChange={(o) => !o && setEditShipment(null)}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleSaveShipment} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{pickLang("Update Shipment", "শিপমেন্ট আপডেট", locale)}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>{pickLang("Status", "স্ট্যাটাস", locale)}</Label>
                <Select value={sStatus} onValueChange={(v) => setSStatus(v as ShipmentStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SHIPMENT_STATUSES.map((st) => (
                      <SelectItem key={st} value={st}>
                        {getStatusLabel(st, "shipment", locale)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sCourier">{pickLang("Courier", "কুরিয়ার", locale)}</Label>
                <Input id="sCourier" value={sCourier} onChange={(e) => setSCourier(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="sTrackCode">{pickLang("Tracking Code", "ট্র্যাকিং কোড", locale)}</Label>
                  <Input id="sTrackCode" value={sTrackingCode} onChange={(e) => setSTrackingCode(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sFee">{pickLang("Courier Fee (৳)", "কুরিয়ার চার্জ (৳)", locale)}</Label>
                  <Input id="sFee" type="number" min="0" value={sFeeTaka} onChange={(e) => setSFeeTaka(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sTrackUrl">{pickLang("Tracking URL", "ট্র্যাকিং লিংক", locale)}</Label>
                <Input id="sTrackUrl" value={sTrackingUrl} onChange={(e) => setSTrackingUrl(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sNote">{pickLang("Note", "নোট", locale)}</Label>
                <Textarea id="sNote" rows={2} value={sNote} onChange={(e) => setSNote(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setEditShipment(null)}>
                {pickLang("Cancel", "বাতিল", locale)}
              </Button>
              <Button type="submit" disabled={updateShipment.isPending}>
                {pickLang("Save", "সংরক্ষণ করুন", locale)}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Timeline Event Modal */}
      <Dialog open={Boolean(eventShipment)} onOpenChange={(o) => !o && setEventShipment(null)}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleSaveEvent} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{pickLang("Add Tracking Event", "ট্র্যাকিং ইভেন্ট যোগ করুন", locale)}</DialogTitle>
              <DialogDescription>
                {eventShipment?.courier_name} · {eventShipment?.tracking_code || ""}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>{pickLang("Status", "স্ট্যাটাস", locale)}</Label>
                <Select value={eStatus} onValueChange={(v) => setEStatus(v as ShipmentStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SHIPMENT_STATUSES.map((st) => (
                      <SelectItem key={st} value={st}>
                        {getStatusLabel(st, "shipment", locale)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="eMessage">{pickLang("Message *", "বার্তা *", locale)}</Label>
                <Textarea
                  id="eMessage"
                  required
                  rows={3}
                  value={eMessage}
                  onChange={(e) => setEMessage(e.target.value)}
                  placeholder={pickLang(
                    "Parcel reached Mymensingh sorting hub",
                    "পার্সেল ময়মনসিংহ হাব-এ পৌঁছেছে",
                    locale,
                  )}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setEventShipment(null)}>
                {pickLang("Cancel", "বাতিল", locale)}
              </Button>
              <Button type="submit" disabled={!eMessage.trim() || addEvent.isPending}>
                {pickLang("Add Event", "ইভেন্ট যোগ করুন", locale)}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Shipping Zone CRUD Modal */}
      <Dialog open={zoneModalOpen} onOpenChange={setZoneModalOpen}>
        <DialogContent className="max-w-lg">
          <form onSubmit={handleSaveZone} className="space-y-4">
            <DialogHeader>
              <DialogTitle>
                {zoneForm.id
                  ? pickLang("Edit Shipping Zone", "ডেলিভারি জোন সম্পাদনা", locale)
                  : pickLang("Add Shipping Zone", "নতুন ডেলিভারি জোন", locale)}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="zNameBn">{pickLang("Name (Bengali) *", "নাম (বাংলা) *", locale)}</Label>
                <Input
                  id="zNameBn"
                  required
                  value={zoneForm.name_bn}
                  onChange={(e) => setZoneForm((f) => ({ ...f, name_bn: e.target.value }))}
                  placeholder="নেত্রকোনা সদর"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="zNameEn">{pickLang("Name (English) *", "নাম (ইংরেজি) *", locale)}</Label>
                <Input
                  id="zNameEn"
                  required
                  value={zoneForm.name}
                  onChange={(e) => setZoneForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Netrokona Sadar"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="zDistricts">
                  {pickLang("Districts (comma-separated)", "জেলাসমূহ (কমা দিয়ে)", locale)}
                </Label>
                <Input
                  id="zDistricts"
                  value={zoneForm.districts}
                  onChange={(e) => setZoneForm((f) => ({ ...f, districts: e.target.value }))}
                  placeholder="Netrokona, Mymensingh"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="zCharge">{pickLang("Charge (৳) *", "চার্জ (৳) *", locale)}</Label>
                <Input
                  id="zCharge"
                  type="number"
                  min="0"
                  required
                  value={zoneForm.chargeTaka}
                  onChange={(e) => setZoneForm((f) => ({ ...f, chargeTaka: e.target.value }))}
                  className="tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="zSort">{pickLang("Sort Order", "ক্রম", locale)}</Label>
                <Input
                  id="zSort"
                  type="number"
                  value={zoneForm.sort_order}
                  onChange={(e) => setZoneForm((f) => ({ ...f, sort_order: e.target.value }))}
                  className="tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="zDaysBn">{pickLang("Est. Days (BN) *", "সময় (বাংলা) *", locale)}</Label>
                <Input
                  id="zDaysBn"
                  required
                  value={zoneForm.estimated_days_bn}
                  onChange={(e) =>
                    setZoneForm((f) => ({ ...f, estimated_days_bn: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="zDaysEn">{pickLang("Est. Days (EN) *", "সময় (ইংরেজি) *", locale)}</Label>
                <Input
                  id="zDaysEn"
                  required
                  value={zoneForm.estimated_days}
                  onChange={(e) =>
                    setZoneForm((f) => ({ ...f, estimated_days: e.target.value }))
                  }
                />
              </div>
              <div className="flex items-center gap-2.5 sm:col-span-2 pt-1">
                <Switch
                  checked={zoneForm.is_active}
                  onCheckedChange={(val) => setZoneForm((f) => ({ ...f, is_active: val }))}
                />
                <Label>{pickLang("Active Zone", "সক্রিয় জোন", locale)}</Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setZoneModalOpen(false)}>
                {pickLang("Cancel", "বাতিল", locale)}
              </Button>
              <Button type="submit" disabled={createZone.isPending || updateZone.isPending}>
                {pickLang("Save Zone", "জোন সংরক্ষণ", locale)}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Zone Confirm */}
      <ConfirmDialog
        open={Boolean(deleteZoneTarget)}
        onOpenChange={(o) => !o && setDeleteZoneTarget(null)}
        title={pickLang("Delete Shipping Zone?", "ডেলিভারি জোন মুছবেন?", locale)}
        description={
          deleteZoneTarget
            ? pickLang(
                `Remove "${deleteZoneTarget.name}" permanently?`,
                `"${deleteZoneTarget.name_bn}" স্থায়ীভাবে মুছে ফেলা হবে?`,
                locale,
              )
            : undefined
        }
        destructive
        isLoading={deleteZone.isPending}
        onConfirm={async () => {
          if (!deleteZoneTarget) return;
          await deleteZone.mutateAsync(deleteZoneTarget.id);
          setDeleteZoneTarget(null);
        }}
      />
    </div>
  );
}
