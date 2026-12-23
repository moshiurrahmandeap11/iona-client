"use client";

import { useLocale, useSession } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  StatusBadge,
  Textarea,
  toast,
} from "@iona/ui";
import { cn, formatDateTime, isValidBdPhone, normalizeBdPhone } from "@iona/utils";
import { Headset, Loader2, MessageSquarePlus, Send, Wifi } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  useCreateSupportThread,
  usePostSupportMessage,
  useSupportThread,
  useSupportThreadStream,
  useSupportThreads,
} from "../hooks/use-support";

export function SupportView() {
  const { locale } = useLocale();
  const { user } = useSession();

  const { data: threadsPage, isLoading: threadsLoading } = useSupportThreads();
  const createThread = useCreateSupportThread();

  const threads = threadsPage?.items ?? [];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creatingNew, setCreatingNew] = useState(true);

  // Auto-select first existing thread once loaded
  useEffect(() => {
    if (!selectedId && threads.length > 0 && !creatingNew) {
      setSelectedId(threads[0]!.id);
    }
  }, [threads, selectedId, creatingNew]);

  const { data: activeThread, isLoading: threadLoading } = useSupportThread(selectedId);
  const { connected } = useSupportThreadStream(selectedId);
  const postMessage = usePostSupportMessage(selectedId);

  // New thread form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [firstMessage, setFirstMessage] = useState("");

  // Active thread reply state
  const [reply, setReply] = useState("");
  const msgEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!user) return;
    if (!name && user.full_name) setName(user.full_name);
    if (!phone && user.phone) setPhone(user.phone);
    if (!email && user.email) setEmail(user.email);
  }, [user, name, phone, email]);

  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread?.messages?.length]);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !firstMessage.trim()) return;
    if (!user && !phone.trim() && !email.trim()) {
      toast.error(
        locale === "bn"
          ? "অনুগ্রহ করে মোবাইল নম্বর বা ইমেইল যেকোনো একটি দিন।"
          : "Please provide either a phone number or email address.",
      );
      return;
    }
    if (phone.trim() && !isValidBdPhone(phone.trim())) {
      toast.error(
        locale === "bn"
          ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন।"
          : "Enter a valid Bangladeshi phone number.",
      );
      return;
    }

    createThread.mutate(
      {
        customer_name: name.trim() || null,
        customer_phone: phone.trim() ? normalizeBdPhone(phone.trim()) : null,
        customer_email: email.trim() || null,
        subject: subject.trim(),
        order_number: orderNumber.trim() || null,
        message: firstMessage.trim(),
      },
      {
        onSuccess: (created) => {
          setSelectedId(created.id);
          setCreatingNew(false);
          setSubject("");
          setOrderNumber("");
          setFirstMessage("");
          toast.success(
            locale === "bn"
              ? "সাপোর্ট টিকেট খোলা হয়েছে! আমাদের টিম শীঘ্রই উত্তর দেবে।"
              : "Support thread started! Our team will reply shortly.",
          );
        },
      },
    );
  };

  const handleReply = (e: FormEvent) => {
    e.preventDefault();
    const text = reply.trim();
    if (!text || !selectedId) return;
    postMessage.mutate(text, {
      onSuccess: () => setReply(""),
    });
  };

  const isClosed =
    activeThread?.status === "closed" || activeThread?.status === "resolved";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2.5 font-serif text-2xl font-semibold text-[#1F1A17] sm:text-3xl">
            <Headset className="size-6 text-[#5B2333]" />
            <span>{locale === "bn" ? "লাইভ কাস্টমার সাপোর্ট" : "Live Customer Support"}</span>
          </h1>
          <p className="mt-1 text-sm text-[#6F655E]">
            {locale === "bn"
              ? "অর্ডার, সাইজ, বিকাশ পেমেন্ট বা ডেলিভারি নিয়ে আমাদের টিমের সাথে সরাসরি কথা বলুন।"
              : "Chat directly with our Netrokona team about orders, sizing, bKash, or delivery."}
          </p>
        </div>

        <Button
          type="button"
          variant={creatingNew ? "default" : "outline"}
          size="sm"
          onClick={() => {
            setCreatingNew(true);
            setSelectedId(null);
          }}
        >
          <MessageSquarePlus className="size-4" />
          <span>{locale === "bn" ? "নতুন বার্তা শুরু করুন" : "New Conversation"}</span>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* Thread list */}
        <Card className="h-fit">
          <CardHeader className="border-b border-[#E7E0D6] py-3.5">
            <CardTitle className="font-serif text-base">
              {locale === "bn" ? "আপনার কথোপকথনসমূহ" : "Your Conversations"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2">
            {threadsLoading ? (
              <div className="flex items-center justify-center py-8 text-[#8E847C]">
                <Loader2 className="size-5 animate-spin" />
              </div>
            ) : threads.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-[#6F655E]">
                {locale === "bn"
                  ? "এখনো কোনো সাপোর্ট চ্যাট নেই। ডান পাশ থেকে নতুন বার্তা শুরু করুন।"
                  : "No support threads yet. Start a new conversation on the right."}
              </p>
            ) : (
              <div className="space-y-1">
                {threads.map((t) => {
                  const active = !creatingNew && selectedId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(t.id);
                        setCreatingNew(false);
                      }}
                      className={cn(
                        "w-full rounded-lg border p-3 text-left transition-colors",
                        active
                          ? "border-[#5B2333] bg-[#F5ECEF]"
                          : "border-transparent hover:bg-[#FAF8F5]",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-[#1F1A17]">{t.subject}</p>
                        {t.unread_by_customer > 0 ? (
                          <Badge variant="brand" className="px-1.5 py-0 text-[10px]">
                            {t.unread_by_customer}
                          </Badge>
                        ) : null}
                      </div>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <StatusBadge
                          status={t.status}
                          domain="support"
                          locale={locale}
                          className="text-[10px]"
                        />
                        <span className="text-[10px] text-[#8E847C]">
                          {formatDateTime(t.last_message_at, locale)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Main pane: New Thread Form OR Active Live Thread */}
        {creatingNew || !selectedId ? (
          <Card>
            <CardHeader className="border-b border-[#E7E0D6] pb-4">
              <CardTitle className="font-serif text-lg">
                {locale === "bn" ? "নতুন সাপোর্ট টিকেট খুলুন" : "Start a Support Thread"}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="sup-name">
                    {locale === "bn" ? "আপনার নাম" : "Your Name"}
                  </Label>
                  <Input
                    id="sup-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={locale === "bn" ? "পূর্ণ নাম" : "Full name"}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="sup-phone">
                    {locale === "bn" ? "মোবাইল নম্বর" : "Phone Number"}
                  </Label>
                  <Input
                    id="sup-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="tabular-nums"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="sup-email">
                    {locale === "bn" ? "ইমেইল (ঐচ্ছিক)" : "Email (optional)"}
                  </Label>
                  <Input
                    id="sup-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="sup-order">
                    {locale === "bn" ? "অর্ডার নম্বর (ঐচ্ছিক)" : "Order Number (optional)"}
                  </Label>
                  <Input
                    id="sup-order"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="IONA-..."
                    className="font-mono"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="sup-subject">
                    {locale === "bn" ? "বিষয় *" : "Subject *"}
                  </Label>
                  <Input
                    id="sup-subject"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={
                      locale === "bn"
                        ? "যেমন: বিকাশ TrxID যাচাই / সাইজ সংক্রান্ত প্রশ্ন"
                        : "e.g. bKash verification / sizing question"
                    }
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="sup-message">
                    {locale === "bn" ? "আপনার বার্তা *" : "Message *"}
                  </Label>
                  <Textarea
                    id="sup-message"
                    required
                    rows={4}
                    value={firstMessage}
                    onChange={(e) => setFirstMessage(e.target.value)}
                    placeholder={
                      locale === "bn"
                        ? "বিস্তারিত লিখে পাঠান..."
                        : "Tell us how we can help..."
                    }
                  />
                </div>

                <div className="sm:col-span-2">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={createThread.isPending}
                    className="w-full sm:w-auto"
                  >
                    {createThread.isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                    <span>{locale === "bn" ? "বার্তা পাঠান" : "Send Message"}</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card className="flex h-[560px] flex-col overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-[#E7E0D6] bg-[#FAF8F5] py-3.5">
              <div className="min-w-0">
                <CardTitle className="truncate font-serif text-base">
                  {activeThread?.subject || (locale === "bn" ? "লোড হচ্ছে..." : "Loading...")}
                </CardTitle>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#6F655E]">
                  {activeThread?.order_number ? (
                    <span className="font-mono">#{activeThread.order_number}</span>
                  ) : null}
                  {connected ? (
                    <span className="inline-flex items-center gap-1 text-[#216E4E]">
                      <Wifi className="size-3" />
                      {locale === "bn" ? "লাইভ সংযুক্ত" : "Live"}
                    </span>
                  ) : null}
                </div>
              </div>
              {activeThread ? (
                <StatusBadge status={activeThread.status} domain="support" locale={locale} />
              ) : null}
            </CardHeader>

            <CardContent className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
              {threadLoading ? (
                <div className="flex h-full items-center justify-center text-[#8E847C]">
                  <Loader2 className="size-6 animate-spin" />
                </div>
              ) : (activeThread?.messages ?? []).map((msg) => {
                const isCustomer = msg.sender_type === "customer";
                return (
                  <div
                    key={msg.id}
                    className={cn("flex flex-col gap-1", isCustomer ? "items-end" : "items-start")}
                  >
                    <div
                      className={cn(
                        "max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
                        isCustomer
                          ? "rounded-br-sm bg-[#5B2333] text-white"
                          : "rounded-bl-sm border border-[#E7E0D6] bg-[#FAF8F5] text-[#1F1A17]",
                      )}
                    >
                      {!isCustomer ? (
                        <p className="mb-0.5 text-[10px] font-semibold text-[#5B2333]">
                          {locale === "bn" ? "আয়না সাপোর্ট টিম" : "Iona Support"}
                        </p>
                      ) : null}
                      {msg.body}
                    </div>
                    <span className="px-1 text-[10px] text-[#8E847C]">
                      {formatDateTime(msg.created_at, locale)}
                    </span>
                  </div>
                );
              })}
              <div ref={msgEndRef} />
            </CardContent>

            <form
              onSubmit={handleReply}
              className="flex gap-2 border-t border-[#E7E0D6] bg-white p-3.5"
            >
              <Input
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                disabled={isClosed || postMessage.isPending}
                placeholder={
                  isClosed
                    ? locale === "bn"
                      ? "এই কথোপকথনটি বন্ধ করা হয়েছে"
                      : "This thread is closed"
                    : locale === "bn"
                      ? "উত্তর লিখুন..."
                      : "Type your reply..."
                }
              />
              <Button
                type="submit"
                disabled={isClosed || !reply.trim() || postMessage.isPending}
              >
                {postMessage.isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                <span className="hidden sm:inline">{locale === "bn" ? "পাঠান" : "Send"}</span>
              </Button>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
}
