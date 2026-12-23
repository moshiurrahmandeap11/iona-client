"use client";

import type { KnowledgeDocType, KnowledgeDocumentRead } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  ConfirmDialog,
  Dialog,
  DialogContent,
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
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
  toast,
} from "@iona/ui";
import { formatDateTime, pickLang } from "@iona/utils";
import { BookOpen, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  useCreateKnowledgeDocMutation,
  useDeleteKnowledgeDocMutation,
  useKnowledgeDocs,
  useReindexKnowledgeMutation,
  useUpdateKnowledgeDocMutation,
} from "../hooks/use-chatbot";

const DOC_TYPES: readonly { value: KnowledgeDocType; bn: string; en: string }[] = [
  { value: "faq", bn: "সাধারণ প্রশ্ন (FAQ)", en: "FAQ" },
  { value: "policy", bn: "নীতিমালা", en: "Policy" },
  { value: "size_guide", bn: "সাইজ গাইড", en: "Size Guide" },
  { value: "custom", bn: "অন্যান্য", en: "Custom" },
];

export function KnowledgeBaseTab() {
  const { locale } = useLocale();
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<KnowledgeDocumentRead | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<KnowledgeDocumentRead | null>(null);

  const [docType, setDocType] = useState<KnowledgeDocType>("faq");
  const [title, setTitle] = useState("");
  const [titleBn, setTitleBn] = useState("");
  const [content, setContent] = useState("");
  const [isActive, setIsActive] = useState(true);

  const docsQuery = useKnowledgeDocs(page);
  const createMutation = useCreateKnowledgeDocMutation();
  const updateMutation = useUpdateKnowledgeDocMutation();
  const deleteMutation = useDeleteKnowledgeDocMutation();
  const reindexMutation = useReindexKnowledgeMutation();

  function openNew() {
    setEditing(null);
    setDocType("faq");
    setTitle("");
    setTitleBn("");
    setContent("");
    setIsActive(true);
    setModalOpen(true);
  }

  function openEdit(doc: KnowledgeDocumentRead) {
    setEditing(doc);
    setDocType((doc.type as KnowledgeDocType) || "faq");
    setTitle(doc.title);
    setTitleBn(doc.title_bn);
    setContent(doc.content);
    setIsActive(doc.is_active);
    setModalOpen(true);
  }

  async function saveDoc() {
    if (!title.trim() || !titleBn.trim() || !content.trim()) {
      toast.error(
        pickLang("Fill all required fields", "সব আবশ্যক তথ্য পূরণ করুন", locale),
      );
      return;
    }
    try {
      if (editing) {
        await updateMutation.mutateAsync({
          id: editing.id,
          body: {
            type: docType,
            title: title.trim(),
            title_bn: titleBn.trim(),
            content: content.trim(),
            is_active: isActive,
          },
        });
        toast.success(pickLang("Document updated", "ডকুমেন্ট আপডেট হয়েছে", locale));
      } else {
        await createMutation.mutateAsync({
          type: docType,
          title: title.trim(),
          title_bn: titleBn.trim(),
          content: content.trim(),
          is_active: isActive,
        });
        toast.success(pickLang("Document created", "ডকুমেন্ট তৈরি হয়েছে", locale));
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : pickLang("Failed", "ব্যর্থ", locale));
    }
  }

  async function handleReindex() {
    try {
      const res = await reindexMutation.mutateAsync();
      toast.success(
        pickLang(
          `Reindexed ${res.documents_indexed} docs, ${res.products_indexed} products (${res.chunks_created} chunks)`,
          `${res.documents_indexed}টি ডকুমেন্ট ও ${res.products_indexed}টি পণ্য ইনডেক্স হয়েছে (${res.chunks_created} চাংক)`,
          locale,
        ),
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Reindex failed", "পুনরায় ইনডেক্স ব্যর্থ", locale),
      );
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(pickLang("Document deleted", "ডকুমেন্ট মুছে ফেলা হয়েছে", locale));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : pickLang("Failed", "ব্যর্থ", locale));
    } finally {
      setDeleteTarget(null);
    }
  }

  const items = docsQuery.data?.items ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#6F655E]">
          {pickLang(
            "Manage bilingual FAQ, policy, and size guide documents indexed in pgvector.",
            "FAQ, নীতিমালা ও সাইজ গাইড পরিচালনা করুন যা AI চ্যাটবটের জন্য ইনডেক্স হয়।",
            locale,
          )}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={reindexMutation.isPending}
            onClick={() => void handleReindex()}
          >
            <RefreshCw
              size={14}
              className={reindexMutation.isPending ? "animate-spin" : undefined}
            />
            {reindexMutation.isPending
              ? pickLang("Reindexing…", "ইনডেক্স হচ্ছে…", locale)
              : pickLang("Reindex All", "সব পুনরায় ইনডেক্স করুন", locale)}
          </Button>
          <Button type="button" onClick={openNew}>
            <Plus size={15} />
            {pickLang("New document", "নতুন ডকুমেন্ট", locale)}
          </Button>
        </div>
      </div>

      {docsQuery.isLoading ? (
        <Skeleton className="h-56 w-full rounded-xl" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={22} />}
          title={pickLang("No knowledge docs yet", "কোনো নলেজ ডকুমেন্ট নেই", locale)}
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{pickLang("Title", "শিরোনাম", locale)}</TableHead>
              <TableHead>{pickLang("Type", "ধরন", locale)}</TableHead>
              <TableHead>{pickLang("Status", "স্ট্যাটাস", locale)}</TableHead>
              <TableHead>{pickLang("Updated", "আপডেট", locale)}</TableHead>
              <TableHead className="text-right">
                {pickLang("Actions", "অ্যাকশন", locale)}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell>
                  <p className="font-medium text-[#1F1A17]">
                    {pickLang(doc.title, doc.title_bn, locale)}
                  </p>
                  <p className="line-clamp-1 text-xs text-[#6F655E]">{doc.content}</p>
                </TableCell>
                <TableCell>
                  <Badge variant="default">{doc.type}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={doc.is_active ? "success" : "default"}>
                    {doc.is_active
                      ? pickLang("Active", "সক্রিয়", locale)
                      : pickLang("Hidden", "লুকানো", locale)}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-[#6F655E]">
                  {formatDateTime(doc.updated_at, locale)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon-sm"
                      onClick={() => openEdit(doc)}
                    >
                      <Pencil size={14} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="text-[#9F2A34] hover:bg-[#FBECEE]"
                      onClick={() => setDeleteTarget(doc)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {docsQuery.data ? (
        <Pagination
          page={page}
          totalPages={docsQuery.data.total_pages}
          onPageChange={setPage}
          locale={locale}
        />
      ) : null}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editing
                ? pickLang("Edit knowledge doc", "ডকুমেন্ট সম্পাদনা", locale)
                : pickLang("New knowledge doc", "নতুন নলেজ ডকুমেন্ট", locale)}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>{pickLang("Type", "ধরন", locale)}</Label>
                <Select
                  value={docType}
                  onValueChange={(v) => setDocType(v as KnowledgeDocType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOC_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {pickLang(t.en, t.bn, locale)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>{pickLang("Title (BN) *", "শিরোনাম (বাংলা) *", locale)}</Label>
                <Input value={titleBn} onChange={(e) => setTitleBn(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>{pickLang("Title (EN) *", "শিরোনাম (EN) *", locale)}</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>{pickLang("Content *", "বিষয়বস্তু *", locale)}</Label>
              <Textarea
                rows={7}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={pickLang(
                  "Write clear policy or FAQ text used by the AI assistant…",
                  "নীতিমালা বা সাধারণ প্রশ্নের পরিষ্কার উত্তর লিখুন…",
                  locale,
                )}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[#E7E0D6] px-3 py-2">
              <span className="text-sm font-medium text-[#1F1A17]">
                {pickLang("Active for AI indexing", "AI ইনডেক্সিংয়ের জন্য সক্রিয়", locale)}
              </span>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              {pickLang("Cancel", "বাতিল", locale)}
            </Button>
            <Button
              disabled={createMutation.isPending || updateMutation.isPending}
              onClick={() => void saveDoc()}
            >
              {pickLang("Save", "সংরক্ষণ করুন", locale)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={pickLang("Delete document?", "ডকুমেন্টটি মুছে ফেলবেন?", locale)}
        description={deleteTarget?.title_bn || deleteTarget?.title}
        destructive
        isLoading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
