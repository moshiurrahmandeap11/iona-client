import axios from "axios";

export interface BackendErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
    request_id?: string;
  };
  detail?: unknown;
  message?: string;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;
  public readonly requestId?: string;

  constructor(params: {
    message: string;
    status: number;
    code?: string;
    details?: unknown;
    requestId?: string;
    cause?: unknown;
  }) {
    super(params.message, params.cause ? { cause: params.cause } : undefined);
    this.name = "ApiError";
    this.status = params.status;
    this.code = params.code ?? "UNKNOWN_ERROR";
    this.details = params.details;
    this.requestId = params.requestId;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isValidation(): boolean {
    return this.status === 400 || this.status === 422;
  }

  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

function formatFastApiDetail(detail: unknown): string | null {
  if (typeof detail === "string" && detail.trim()) {
    return detail.trim();
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: unknown; loc?: unknown };
    if (first && typeof first.msg === "string") {
      const loc = Array.isArray(first.loc)
        ? first.loc.filter((part) => part !== "body").join(".")
        : "";
      return loc ? `${loc}: ${first.msg}` : first.msg;
    }
  }
  return null;
}

export function parseApiError(error: unknown, fallbackMessage = "কিছু একটা সমস্যা হয়েছে"): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const data = error.response?.data as BackendErrorPayload | string | undefined;

    if (data && typeof data === "object") {
      if (data.error && typeof data.error === "object") {
        const err = data.error;
        return new ApiError({
          message: err.message?.trim() || fallbackMessage,
          status,
          code: err.code?.trim() || `HTTP_${status || "NETWORK"}`,
          details: err.details,
          requestId: err.request_id,
          cause: error,
        });
      }

      const fastApiMsg = formatFastApiDetail(data.detail);
      if (fastApiMsg) {
        return new ApiError({
          message: fastApiMsg,
          status,
          code: status === 422 ? "VALIDATION_ERROR" : `HTTP_${status || "ERROR"}`,
          details: data.detail,
          cause: error,
        });
      }

      if (typeof data.message === "string" && data.message.trim()) {
        return new ApiError({
          message: data.message.trim(),
          status,
          code: `HTTP_${status || "ERROR"}`,
          cause: error,
        });
      }
    }

    if (error.code === "ERR_NETWORK" || status === 0) {
      return new ApiError({
        message: "সার্ভারের সাথে সংযোগ করা যাচ্ছে না। ইন্টারনেট সংযোগ পরীক্ষা করুন।",
        status: 0,
        code: "NETWORK_ERROR",
        cause: error,
      });
    }

    if (error.code === "ECONNABORTED") {
      return new ApiError({
        message: "অনুরোধের সময় শেষ হয়েছে। আবার চেষ্টা করুন।",
        status: 0,
        code: "TIMEOUT",
        cause: error,
      });
    }

    return new ApiError({
      message: fallbackMessage,
      status,
      code: `HTTP_${status}`,
      cause: error,
    });
  }

  if (error instanceof Error) {
    return new ApiError({
      message: error.message || fallbackMessage,
      status: 0,
      code: "CLIENT_ERROR",
      cause: error,
    });
  }

  return new ApiError({
    message: fallbackMessage,
    status: 0,
    code: "UNKNOWN_ERROR",
    cause: error,
  });
}

const EN_ERROR_BY_CODE = {
  VALIDATION_ERROR: "Invalid input. Please check all fields and try again.",
  AUTHENTICATION_REQUIRED: "Please sign in first.",
  INVALID_TOKEN: "Your session has expired or is invalid. Please sign in again.",
  INVALID_TOKEN_TYPE: "Invalid session token.",
  PERMISSION_DENIED: "You do not have permission to perform this action.",
  STAFF_REQUIRED: "This action is restricted to staff members.",
  ORIGIN_NOT_ALLOWED: "Request origin is not allowed.",
  CSRF_INVALID: "Security verification (CSRF) failed. Please reload the page and try again.",
  RATE_LIMITED: "Too many requests. Please wait a moment and try again.",
  NOT_FOUND: "Requested resource was not found.",
  CONFLICT: "A conflict occurred with the current state.",
  DUPLICATE_SKU: "This SKU is already in use.",
  COUPON_INVALID: "This coupon code is invalid or expired.",
  OUT_OF_STOCK: "This item is currently out of stock.",
  INSUFFICIENT_STOCK: "Not enough stock available for the requested quantity.",
  NETWORK_ERROR: "Unable to reach the server. Please check your connection.",
  TIMEOUT: "Request timed out. Please try again.",
  UNKNOWN_ERROR: "Something went wrong. Please try again.",
} as const;

function getPreferredLocale(): "en" | "bn" {
  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem("iona_locale");
      if (stored === "bn" || stored === "en") return stored;
    } catch {
      // ignore storage errors
    }
  }
  return "en";
}

function localizeApiMessage(code: string, status: number, rawMessage: string): string {
  if (getPreferredLocale() !== "en") return rawMessage;
  const mapped = (EN_ERROR_BY_CODE as Record<string, string>)[code];
  if (mapped) return mapped;
  if (status === 401) return EN_ERROR_BY_CODE.AUTHENTICATION_REQUIRED;
  if (status === 403) return EN_ERROR_BY_CODE.PERMISSION_DENIED;
  if (status === 404) return EN_ERROR_BY_CODE.NOT_FOUND;
  if (status === 422) return EN_ERROR_BY_CODE.VALIDATION_ERROR;
  if (status === 429) return EN_ERROR_BY_CODE.RATE_LIMITED;
  if (status >= 500) return "Server error. Please try again in a moment.";
  return rawMessage;
}

export function getErrorMessage(
  error: unknown,
  fallbackBn = "কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন",
): string {
  const parsed = error instanceof ApiError ? error : parseApiError(error, fallbackBn);
  const raw = parsed.message || fallbackBn;
  return localizeApiMessage(parsed.code, parsed.status, raw);
}
