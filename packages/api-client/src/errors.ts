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

export function getErrorMessage(
  error: unknown,
  fallbackBn = "কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন",
): string {
  if (error instanceof ApiError) {
    return error.message || fallbackBn;
  }
  return parseApiError(error, fallbackBn).message;
}
