import { ApiError } from "./errors";
import { CSRF_HEADER_NAME, ensureCsrfToken, getApiBaseUrl, readCsrfCookie } from "./http";

export type SSEEventType = "meta" | "status" | "token" | "cards" | "done" | "error" | (string & {});

export interface SSEEvent<T = unknown> {
  event: SSEEventType;
  data: T;
  raw: string;
}

export interface StreamSSEOptions {
  path: string;
  method?: "GET" | "POST";
  body?: unknown;
  signal?: AbortSignal;
  headers?: Record<string, string>;
  onOpen?: (response: Response) => void;
  onEvent: (event: SSEEvent) => void;
  onError?: (error: ApiError | Error) => void;
}

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
}

function parseFrame(frame: string): SSEEvent | null {
  const lines = frame.split(/\r?\n/);
  let eventName = "message";
  const dataLines: string[] = [];

  for (const line of lines) {
    // Ignore SSE heartbeat / comment lines like ": heartbeat"
    if (!line || line.startsWith(":")) continue;

    const colonIndex = line.indexOf(":");
    if (colonIndex === -1) continue;

    const field = line.slice(0, colonIndex).trim();
    const rawValue = line.slice(colonIndex + 1);
    const value = rawValue.startsWith(" ") ? rawValue.slice(1) : rawValue;

    if (field === "event") {
      eventName = value || "message";
    } else if (field === "data") {
      dataLines.push(value);
    }
  }

  if (dataLines.length === 0) return null;

  const raw = dataLines.join("\n");
  let parsed: unknown = raw;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Keep raw text when frame payload is not JSON
  }

  return {
    event: eventName as SSEEventType,
    data: parsed,
    raw,
  };
}

/**
 * Stream Server-Sent Events over fetch + ReadableStream.
 * Supports POST bodies, httpOnly cookies, CSRF double-submit header,
 * heartbeat comment skipping, and AbortController cancellation.
 */
export async function streamSSE({
  path,
  method = "POST",
  body,
  signal,
  headers,
  onOpen,
  onEvent,
  onError,
}: StreamSSEOptions): Promise<void> {
  try {
    const reqHeaders: Record<string, string> = {
      Accept: "text/event-stream",
      ...headers,
    };

    if (method === "POST") {
      reqHeaders["Content-Type"] = reqHeaders["Content-Type"] ?? "application/json";
      if (typeof window !== "undefined") {
        const csrfToken = readCsrfCookie() ?? (await ensureCsrfToken());
        if (csrfToken) {
          reqHeaders[CSRF_HEADER_NAME] = csrfToken;
        }
      }
    }

    const response = await fetch(buildUrl(path), {
      method,
      credentials: "include",
      headers: reqHeaders,
      body: method === "POST" && body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });

    if (!response.ok) {
      let message = "স্ট্রিমিং সংযোগে সমস্যা হয়েছে";
      let code = `HTTP_${response.status}`;
      let details: unknown;
      let requestId: string | undefined;

      try {
        const payload = (await response.json()) as {
          error?: { code?: string; message?: string; details?: unknown; request_id?: string };
          detail?: string;
        };
        if (payload?.error) {
          message = payload.error.message || message;
          code = payload.error.code || code;
          details = payload.error.details;
          requestId = payload.error.request_id;
        } else if (typeof payload?.detail === "string") {
          message = payload.detail;
        }
      } catch {
        // Ignore JSON parse error
      }

      const apiErr = new ApiError({
        message,
        status: response.status,
        code,
        details,
        requestId,
      });
      onError?.(apiErr);
      throw apiErr;
    }

    onOpen?.(response);

    if (!response.body) {
      throw new ApiError({
        message: "সার্ভার থেকে কোনো স্ট্রিম পাওয়া যায়নি",
        status: response.status,
        code: "EMPTY_STREAM",
      });
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE frames are delimited by a blank line (\n\n or \r\n\r\n)
        let boundaryMatch = buffer.match(/\r?\n\r?\n/);
        while (boundaryMatch && boundaryMatch.index !== undefined) {
          const boundaryIndex = boundaryMatch.index;
          const boundaryLength = boundaryMatch[0].length;
          const rawFrame = buffer.slice(0, boundaryIndex);
          buffer = buffer.slice(boundaryIndex + boundaryLength);

          const parsed = parseFrame(rawFrame);
          if (parsed) {
            onEvent(parsed);
          }

          boundaryMatch = buffer.match(/\r?\n\r?\n/);
        }
      }

      // Flush any trailing bytes
      buffer += decoder.decode();
      if (buffer.trim()) {
        const parsed = parseFrame(buffer);
        if (parsed) {
          onEvent(parsed);
        }
      }
    } finally {
      reader.releaseLock();
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return;
    }
    if (error instanceof Error) {
      if (!(error instanceof ApiError)) {
        onError?.(error);
      }
    }
    throw error;
  }
}
