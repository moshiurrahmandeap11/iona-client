"use client";

import { PageHeader } from "@/modules/shell";
import { Can, useLocale } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Switch,
  Textarea,
} from "@iona/ui";
import { parseTakaToPoisha, pickLang, poishaToTaka } from "@iona/utils";
import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useAdminSettings, useUpdateAdminSettings } from "../hooks/use-settings";

function asStr(val: unknown, fallback = ""): string {
  return typeof val === "string" ? val : fallback;
}

function asBool(val: unknown, fallback = false): boolean {
  return typeof val === "boolean" ? val : fallback;
}

function asNum(val: unknown, fallback = 0): number {
  return typeof val === "number" && Number.isFinite(val) ? val : fallback;
}

export function SettingsView() {
  const { locale } = useLocale();
  const { data: settings, isLoading } = useAdminSettings();
  const updateSettings = useUpdateAdminSettings();

  // Store identity
  const [storeName, setStoreName] = useState("Iona");
  const [storeNameBn, setStoreNameBn] = useState("আয়না");
  const [storePhone, setStorePhone] = useState("");
  const [storeEmail, setStoreEmail] = useState("");
  const [storeAddress, setStoreAddress] = useState("");
  const [socialFb, setSocialFb] = useState("");
  const [socialIg, setSocialIg] = useState("");
  const [socialWa, setSocialWa] = useState("");
  const [socialYt, setSocialYt] = useState("");

  // bKash Personal
  const [bkashEnabled, setBkashEnabled] = useState(true);
  const [bkashNumber, setBkashNumber] = useState("");
  const [bkashAccountType, setBkashAccountType] = useState("personal");
  const [bkashInstBn, setBkashInstBn] = useState("");
  const [bkashInstEn, setBkashInstEn] = useState("");

  // COD
  const [codEnabled, setCodEnabled] = useState(true);
  const [codRequireAdvance, setCodRequireAdvance] = useState(true);
  const [codMaxTaka, setCodMaxTaka] = useState("50000");

  // Reviews
  const [reviewApproval, setReviewApproval] = useState(true);

  // Support alerts
  const [supportAlertEmail, setSupportAlertEmail] = useState("");
  const [supportCooldown, setSupportCooldown] = useState("15");

  // AI Chatbot
  const [chatbotEnabled, setChatbotEnabled] = useState(true);
  const [chatbotDailyTokens, setChatbotDailyTokens] = useState("100000");

  useEffect(() => {
    if (!settings) return;
    setStoreName(asStr(settings["store.name"], "Iona"));
    setStoreNameBn(asStr(settings["store.name_bn"], "আয়না"));
    setStorePhone(asStr(settings["store.phone"]));
    setStoreEmail(asStr(settings["store.email"]));
    setStoreAddress(asStr(settings["store.address"]));

    const social =
      settings["store.social"] && typeof settings["store.social"] === "object"
        ? (settings["store.social"] as Record<string, unknown>)
        : {};
    setSocialFb(asStr(social.facebook));
    setSocialIg(asStr(social.instagram));
    setSocialWa(asStr(social.whatsapp));
    setSocialYt(asStr(social.youtube));

    setBkashEnabled(asBool(settings["payment.bkash.enabled"], true));
    setBkashNumber(asStr(settings["payment.bkash.number"]));
    setBkashAccountType(asStr(settings["payment.bkash.account_type"], "personal"));
    setBkashInstBn(asStr(settings["payment.bkash.instructions_bn"]));
    setBkashInstEn(asStr(settings["payment.bkash.instructions_en"]));

    setCodEnabled(asBool(settings["payment.cod.enabled"], true));
    setCodRequireAdvance(asBool(settings["payment.cod.require_delivery_advance"], true));
    setCodMaxTaka(String(poishaToTaka(asNum(settings["payment.cod.max_order_amount"], 5_000_000))));

    setReviewApproval(asBool(settings["reviews.require_approval"], true));

    setSupportAlertEmail(asStr(settings["support.alert_email"]));
    setSupportCooldown(String(asNum(settings["support.alert_cooldown_minutes"], 15)));

    setChatbotEnabled(asBool(settings["chatbot.customer.enabled"], true));
    setChatbotDailyTokens(String(asNum(settings["chatbot.daily_token_limit"], 100_000)));
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const maxPoisha = parseTakaToPoisha(codMaxTaka) ?? 5_000_000;
    await updateSettings.mutateAsync({
      "store.name": storeName.trim(),
      "store.name_bn": storeNameBn.trim(),
      "store.phone": storePhone.trim(),
      "store.email": storeEmail.trim(),
      "store.address": storeAddress.trim(),
      "store.social": {
        facebook: socialFb.trim(),
        instagram: socialIg.trim(),
        whatsapp: socialWa.trim(),
        youtube: socialYt.trim(),
      },
      "payment.bkash.enabled": bkashEnabled,
      "payment.bkash.number": bkashNumber.trim(),
      "payment.bkash.account_type": bkashAccountType,
      "payment.bkash.instructions_bn": bkashInstBn.trim(),
      "payment.bkash.instructions_en": bkashInstEn.trim(),
      "payment.cod.enabled": codEnabled,
      "payment.cod.require_delivery_advance": codRequireAdvance,
      "payment.cod.max_order_amount": maxPoisha,
      "reviews.require_approval": reviewApproval,
      "support.alert_email": supportAlertEmail.trim(),
      "support.alert_cooldown_minutes": Math.max(1, Number(supportCooldown) || 15),
      "chatbot.customer.enabled": chatbotEnabled,
      "chatbot.daily_token_limit": Math.max(0, Number(chatbotDailyTokens) || 0),
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-60 w-full" />
        <Skeleton className="h-60 w-full" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <PageHeader
        title={pickLang("Store Settings", "স্টোর সেটিংস", locale)}
        description={pickLang(
          "Configure Netrokona store identity, bKash Personal number, COD rules, reviews, support alerts, and AI assistant limits.",
          "স্টোরের পরিচয়, বিকাশ পার্সোনাল নম্বর, COD নিয়ম, রিভিউ, সাপোর্ট ইমেইল অ্যালার্ট ও AI চ্যাটবট সীমা নিয়ন্ত্রণ করুন।",
          locale,
        )}
        actions={
          <Can permission="settings:update">
            <Button type="submit" disabled={updateSettings.isPending}>
              <Save size={15} />
              {updateSettings.isPending
                ? pickLang("Saving…", "সংরক্ষণ হচ্ছে…", locale)
                : pickLang("Save All Settings", "সব সেটিংস সংরক্ষণ করুন", locale)}
            </Button>
          </Can>
        }
      />

      {/* Store Identity */}
      <Card>
        <CardHeader>
          <CardTitle>{pickLang("Store Identity", "স্টোর পরিচয়", locale)}</CardTitle>
          <CardDescription>
            {pickLang("Shown across storefront, emails, and printed invoices.", "স্টোরফ্রন্ট, ইমেইল ও প্রিন্টেড ইনভয়েসে ব্যবহৃত হবে।", locale)}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="sNameBn">{pickLang("Store Name (Bengali)", "স্টোরের নাম (বাংলা)", locale)}</Label>
            <Input id="sNameBn" value={storeNameBn} onChange={(e) => setStoreNameBn(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sNameEn">{pickLang("Store Name (English)", "স্টোরের নাম (ইংরেজি)", locale)}</Label>
            <Input id="sNameEn" value={storeName} onChange={(e) => setStoreName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sPhone">{pickLang("Phone", "ফোন নম্বর", locale)}</Label>
            <Input id="sPhone" value={storePhone} onChange={(e) => setStorePhone(e.target.value)} className="tabular-nums" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sEmail">{pickLang("Support Email", "সাপোর্ট ইমেইল", locale)}</Label>
            <Input id="sEmail" type="email" value={storeEmail} onChange={(e) => setStoreEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="sAddress">{pickLang("Store Address (Netrokona)", "স্টোরের ঠিকানা (নেত্রকোনা)", locale)}</Label>
            <Input id="sAddress" value={storeAddress} onChange={(e) => setStoreAddress(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="socFb">Facebook URL</Label>
            <Input id="socFb" value={socialFb} onChange={(e) => setSocialFb(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="socWa">WhatsApp</Label>
            <Input id="socWa" value={socialWa} onChange={(e) => setSocialWa(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="socIg">Instagram URL</Label>
            <Input id="socIg" value={socialIg} onChange={(e) => setSocialIg(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="socYt">YouTube URL</Label>
            <Input id="socYt" value={socialYt} onChange={(e) => setSocialYt(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {/* bKash Personal Settings */}
      <Card className="border-[#E7D8B9]">
        <CardHeader>
          <CardTitle>{pickLang("bKash Personal Payment", "বিকাশ পার্সোনাল পেমেন্ট", locale)}</CardTitle>
          <CardDescription>
            {pickLang("Send Money number and instructions displayed at checkout.", "চেকআউট পেজে প্রদর্শিত Send Money নম্বর ও নির্দেশনা।", locale)}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Switch checked={bkashEnabled} onCheckedChange={setBkashEnabled} />
            <Label>{pickLang("Enable bKash manual payments", "বিকাশ ম্যানুয়াল পেমেন্ট চালু রাখুন", locale)}</Label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="bkNum">{pickLang("bKash Number", "বিকাশ নম্বর", locale)}</Label>
              <Input
                id="bkNum"
                value={bkashNumber}
                onChange={(e) => setBkashNumber(e.target.value)}
                placeholder="017XXXXXXXX"
                className="font-mono tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <Label>{pickLang("Account Type", "অ্যাকাউন্টের ধরন", locale)}</Label>
              <Select value={bkashAccountType} onValueChange={setBkashAccountType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Personal</SelectItem>
                  <SelectItem value="merchant">Merchant</SelectItem>
                  <SelectItem value="agent">Agent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bkBn">{pickLang("Instructions (Bengali)", "নির্দেশনা (বাংলা)", locale)}</Label>
            <Textarea id="bkBn" rows={2} value={bkashInstBn} onChange={(e) => setBkashInstBn(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bkEn">{pickLang("Instructions (English)", "নির্দেশনা (ইংরেজি)", locale)}</Label>
            <Textarea id="bkEn" rows={2} value={bkashInstEn} onChange={(e) => setBkashInstEn(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {/* COD & Reviews */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{pickLang("Cash on Delivery (COD)", "ক্যাশ অন ডেলিভারি (COD)", locale)}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Switch checked={codEnabled} onCheckedChange={setCodEnabled} />
              <Label>{pickLang("Enable COD checkout", "COD চেকআউট চালু রাখুন", locale)}</Label>
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={codRequireAdvance} onCheckedChange={setCodRequireAdvance} />
              <Label>
                {pickLang(
                  "Require delivery charge advance via bKash",
                  "COD অর্ডারে ডেলিভারি চার্জ অগ্রিম বাধ্যতামূলক",
                  locale,
                )}
              </Label>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="codMax">
                {pickLang("Max COD Order Amount (৳)", "সর্বোচ্চ COD অর্ডারের পরিমাণ (৳)", locale)}
              </Label>
              <Input
                id="codMax"
                type="number"
                min="0"
                value={codMaxTaka}
                onChange={(e) => setCodMaxTaka(e.target.value)}
                className="tabular-nums"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{pickLang("Reviews & Moderation", "রিভিউ মডারেশন", locale)}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Switch checked={reviewApproval} onCheckedChange={setReviewApproval} />
              <Label>
                {pickLang(
                  "Require admin approval before publishing reviews",
                  "রিভিউ প্রকাশের আগে অ্যাডমিন অনুমোদন প্রয়োজন",
                  locale,
                )}
              </Label>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Support Alerts & AI Chatbot */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{pickLang("Support Email Alerts", "সাপোর্ট ইমেইল অ্যালার্ট", locale)}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="supEmail">
                {pickLang("Alert Email (internal)", "অ্যালার্ট ইমেইল (অভ্যন্তরীণ)", locale)}
              </Label>
              <Input
                id="supEmail"
                type="email"
                value={supportAlertEmail}
                onChange={(e) => setSupportAlertEmail(e.target.value)}
                placeholder="ops@iona.bd"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="supCd">
                {pickLang("Cooldown Minutes", "কুলডাউন সময় (মিনিট)", locale)}
              </Label>
              <Input
                id="supCd"
                type="number"
                min="1"
                value={supportCooldown}
                onChange={(e) => setSupportCooldown(e.target.value)}
                className="tabular-nums"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{pickLang("AI Chatbot Settings", "AI চ্যাটবট সেটিংস", locale)}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Switch checked={chatbotEnabled} onCheckedChange={setChatbotEnabled} />
              <Label>
                {pickLang(
                  "Enable storefront AI assistant",
                  "স্টোরফ্রন্ট AI অ্যাসিস্ট্যান্ট চালু রাখুন",
                  locale,
                )}
              </Label>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="botLimit">
                {pickLang("Daily Token Limit", "দৈনিক টোকেন সীমা", locale)}
              </Label>
              <Input
                id="botLimit"
                type="number"
                min="0"
                value={chatbotDailyTokens}
                onChange={(e) => setChatbotDailyTokens(e.target.value)}
                className="tabular-nums"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
