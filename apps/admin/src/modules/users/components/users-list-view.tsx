"use client";

import { PageHeader } from "@/modules/shell";
import { Can, useLocale } from "@iona/auth";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Pagination,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@iona/ui";
import { formatDate, pickLang } from "@iona/utils";
import { Search, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  useAllRoles,
  useUpdateUserStatus,
  useUsersList,
} from "../hooks/use-users";

export function UsersListView() {
  const { locale } = useLocale();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [role, setRole] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading } = useUsersList({
    search: debouncedSearch || undefined,
    status: status === "all" ? undefined : status,
    role: role === "all" ? undefined : role,
    page,
  });
  const { data: roles = [] } = useAllRoles();
  const updateStatus = useUpdateUserStatus();

  const users = data?.items ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={pickLang("Customers & Staff", "গ্রাহক ও স্টাফ", locale)}
        description={pickLang(
          "Browse accounts, suspend or reactivate users, and manage multi-role staff assignments.",
          "গ্রাহক ও স্টাফ অ্যাকাউন্ট দেখুন, সক্রিয়/স্থগিত করুন এবং রোল নির্ধারণ করুন।",
          locale,
        )}
      />

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#8E847C]"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={pickLang("Name, email or phone…", "নাম, ইমেইল বা ফোন…", locale)}
              className="pl-9"
            />
          </div>

          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{pickLang("All statuses", "সব স্ট্যাটাস", locale)}</SelectItem>
              <SelectItem value="active">{pickLang("Active", "সক্রিয়", locale)}</SelectItem>
              <SelectItem value="suspended">{pickLang("Suspended", "স্থগিত", locale)}</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={role}
            onValueChange={(v) => {
              setRole(v);
              setPage(1);
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{pickLang("All roles", "সব রোল", locale)}</SelectItem>
              {roles.map((r) => (
                <SelectItem key={r.id} value={r.key}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Users size={20} />}
              title={pickLang("No users found", "কোনো ব্যবহারকারী পাওয়া যায়নি", locale)}
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{pickLang("User", "ব্যবহারকারী", locale)}</TableHead>
                <TableHead>{pickLang("Phone", "ফোন", locale)}</TableHead>
                <TableHead>{pickLang("Roles", "রোল", locale)}</TableHead>
                <TableHead>{pickLang("Status", "অবস্থা", locale)}</TableHead>
                <TableHead>{pickLang("Joined", "যোগদান", locale)}</TableHead>
                <TableHead className="text-right">{pickLang("Actions", "অ্যাকশন", locale)}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <Link
                      href={`/customers/${u.id}`}
                      className="flex items-center gap-2.5 group"
                    >
                      <Avatar className="size-8">
                        {u.avatar_url ? (
                          <AvatarImage src={u.avatar_url} alt={u.full_name} />
                        ) : null}
                        <AvatarFallback className="bg-[#5B2333]/10 text-xs font-semibold text-[#5B2333]">
                          {u.full_name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#1F1A17] group-hover:text-[#5B2333]">
                          {u.full_name}
                        </p>
                        <p className="truncate text-xs text-[#6F655E]">{u.email}</p>
                      </div>
                    </Link>
                  </TableCell>
                  <TableCell className="text-xs text-[#6F655E] tabular-nums">
                    {u.phone || "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {(u.roles ?? []).length === 0 ? (
                        <Badge variant="default" className="text-[10px]">
                          {pickLang("Customer", "গ্রাহক", locale)}
                        </Badge>
                      ) : (
                        (u.roles ?? []).map((r) => (
                          <Badge key={r} variant="brand" className="text-[10px]">
                            {r}
                          </Badge>
                        ))
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={u.status} domain="user" locale={locale} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-[#6F655E]">
                    {formatDate(u.created_at, locale)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1.5">
                      <Link href={`/customers/${u.id}`}>
                        <Button variant="secondary" size="sm">
                          {pickLang("Manage", "দেখুন", locale)}
                        </Button>
                      </Link>
                      <Can permission="user:update">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={updateStatus.isPending}
                          onClick={() =>
                            updateStatus.mutate({
                              userId: u.id,
                              status: u.status === "active" ? "suspended" : "active",
                            })
                          }
                        >
                          {u.status === "active"
                            ? pickLang("Suspend", "স্থগিত", locale)
                            : pickLang("Activate", "সক্রিয়", locale)}
                        </Button>
                      </Can>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {data && data.total_pages > 1 ? (
        <Pagination
          page={page}
          totalPages={data.total_pages}
          totalItems={data.total}
          onPageChange={setPage}
          locale={locale}
        />
      ) : null}
    </div>
  );
}
