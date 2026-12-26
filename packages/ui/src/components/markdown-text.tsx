"use client";

import { cn } from "@iona/utils";
import type { ReactNode } from "react";

/**
 * Lightweight, XSS-safe Markdown renderer for AI assistant responses.
 * Renders headings, bullet/numbered lists, links (safe relative `/` or `http(s)` only),
 * bold, italic, and inline code as React nodes without using dangerouslySetInnerHTML.
 */
function isSafeHref(rawHref: string): boolean {
  const href = rawHref.trim();
  if (!href) return false;
  if (href.startsWith("/") && !href.startsWith("//")) return true;
  return /^https?:\/\//i.test(href);
}

function renderInline(
  text: string,
  keyPrefix: string,
  onLinkClick?: (href: string) => void,
): ReactNode[] {
  const tokens: ReactNode[] = [];
  const pattern = /(\[[^\]]+\]\([^)\s]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(text);
  let idx = 0;

  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const raw = match[0];
    if (raw.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(raw);
      if (linkMatch?.[1] && linkMatch[2] && isSafeHref(linkMatch[2])) {
        const href = linkMatch[2].trim();
        const isExternal = /^https?:\/\//i.test(href);
        tokens.push(
          <a
            key={`${keyPrefix}-a-${idx++}`}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            onClick={() => onLinkClick?.(href)}
            className="font-medium text-[#5B2333] underline decoration-[#5B2333]/40 underline-offset-2 transition-colors hover:text-[#461A26] hover:decoration-[#5B2333]"
          >
            {linkMatch[1]}
          </a>,
        );
      } else {
        tokens.push(linkMatch?.[1] ?? raw);
      }
    } else if (raw.startsWith("`") && raw.endsWith("`")) {
      tokens.push(
        <code
          key={`${keyPrefix}-c-${idx++}`}
          className="rounded bg-[#F4EFE8] px-1.5 py-0.5 font-mono text-[12px] text-[#5B2333]"
        >
          {raw.slice(1, -1)}
        </code>,
      );
    } else if (raw.startsWith("**") && raw.endsWith("**")) {
      tokens.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-semibold text-[#1F1A17]">
          {raw.slice(2, -2)}
        </strong>,
      );
    } else if (raw.startsWith("*") && raw.endsWith("*")) {
      tokens.push(
        <em key={`${keyPrefix}-i-${idx++}`} className="italic">
          {raw.slice(1, -1)}
        </em>,
      );
    }
    lastIndex = match.index + raw.length;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

export function MarkdownText({
  content,
  className,
  onLinkClick,
}: {
  content: string;
  className?: string;
  onLinkClick?: (href: string) => void;
}) {
  const lines = content.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Heading (#, ##, ###)
    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (headingMatch?.[2]) {
      blocks.push(
        <p
          key={`h-${i}`}
          className="pt-1 font-serif text-[15px] font-semibold leading-snug text-[#1F1A17]"
        >
          {renderInline(headingMatch[2], `h-${i}`, onLinkClick)}
        </p>,
      );
      i += 1;
      continue;
    }

    // Unordered list (*, -, •)
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: ReactNode[] = [];
      const start = i;
      while (i < lines.length) {
        const cur = (lines[i] ?? "").trim();
        const m = /^[-*•]\s+(.+)$/.exec(cur);
        if (!m?.[1]) break;
        items.push(
          <li key={`ul-${i}`} className="leading-relaxed">
            {renderInline(m[1], `ul-${i}`, onLinkClick)}
          </li>,
        );
        i += 1;
      }
      blocks.push(
        <ul key={`ul-blk-${start}`} className="list-disc space-y-1 pl-5 text-sm">
          {items}
        </ul>,
      );
      continue;
    }

    // Ordered list (1. / ১.)
    if (/^[0-9০-৯]+[.)]\s+/.test(trimmed)) {
      const items: ReactNode[] = [];
      const start = i;
      while (i < lines.length) {
        const cur = (lines[i] ?? "").trim();
        const m = /^[0-9০-৯]+[.)]\s+(.+)$/.exec(cur);
        if (!m?.[1]) break;
        items.push(
          <li key={`ol-${i}`} className="leading-relaxed">
            {renderInline(m[1], `ol-${i}`, onLinkClick)}
          </li>,
        );
        i += 1;
      }
      blocks.push(
        <ol key={`ol-blk-${start}`} className="list-decimal space-y-1.5 pl-5 text-sm">
          {items}
        </ol>,
      );
      continue;
    }

    // Normal paragraph line
    blocks.push(
      <p key={`p-${i}`} className="text-sm leading-relaxed">
        {renderInline(trimmed, `p-${i}`, onLinkClick)}
      </p>,
    );
    i += 1;
  }

  return <div className={cn("space-y-2 text-[#1F1A17]", className)}>{blocks}</div>;
}
