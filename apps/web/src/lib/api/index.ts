export type QueryValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | Array<string | number | boolean | null | undefined>;

export type QueryParams = Record<string, QueryValue>;

export type ResponseParser = "json" | "text" | "void";

export type NextFetchConfig = {
  revalidate?: number | false;
  tags?: string[];
};

export type RequestOptions<TBody = unknown> = {
  query?: QueryParams;
  body?: TBody;
  headers?: HeadersInit;
  auth?: boolean;
  authToken?: string;
  parseAs?: ResponseParser;
  next?: NextFetchConfig;
  cache?: RequestCache;
  signal?: AbortSignal;
  revalidate?: number | false;
};

export type FetchClientConfig = {
  baseUrl: string;
  defaultHeaders?: HeadersInit;
  getAuthToken?: () => Promise<string | undefined>;
  fetchFn?: typeof fetch;
};

type ApiErrorInput = {
  status: number;
  message: string;
  details?: unknown;
  url: string;
  method: string;
};

export class ApiError extends Error {
  readonly status: number;
  readonly details: unknown;
  readonly url: string;
  readonly method: string;

  constructor({ status, message, details, url, method }: ApiErrorInput) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
    this.url = url;
    this.method = method;
  }
}

function isNil(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}

function isBodyInit(value: unknown): value is BodyInit {
  if (typeof value === "string") return true;
  if (value instanceof FormData) return true;
  if (value instanceof URLSearchParams) return true;
  if (value instanceof Blob) return true;
  if (value instanceof ArrayBuffer) return true;
  if (ArrayBuffer.isView(value)) return true;
  if (typeof ReadableStream !== "undefined" && value instanceof ReadableStream)
    return true;
  return false;
}

export class FetchClient {
  private readonly baseUrl: string;
  private readonly defaultHeaders: Headers;
  private readonly getAuthToken?: () => Promise<string | undefined>;
  private readonly customFetchFn?: typeof fetch;

  constructor({
    baseUrl,
    defaultHeaders,
    getAuthToken,
    fetchFn,
  }: FetchClientConfig) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.defaultHeaders = new Headers(defaultHeaders);
    this.getAuthToken = getAuthToken;
    this.customFetchFn = fetchFn;
  }

  async get<TResponse = unknown>(
    path: string,
    options?: Omit<RequestOptions, "body">,
  ): Promise<TResponse> {
    return this.request<TResponse>("GET", path, options);
  }

  async post<TResponse = unknown, TBody = unknown>(
    path: string,
    body?: TBody,
    options?: Omit<RequestOptions<TBody>, "body">,
  ): Promise<TResponse> {
    return this.request<TResponse, TBody>("POST", path, { ...options, body });
  }

  async patch<TResponse = unknown, TBody = unknown>(
    path: string,
    body?: TBody,
    options?: Omit<RequestOptions<TBody>, "body">,
  ): Promise<TResponse> {
    return this.request<TResponse, TBody>("PATCH", path, { ...options, body });
  }

  async delete<TResponse = unknown>(
    path: string,
    options?: Omit<RequestOptions, "body">,
  ): Promise<TResponse> {
    return this.request<TResponse>("DELETE", path, options);
  }

  async request<TResponse = unknown, TBody = unknown>(
    method: string,
    path: string,
    options?: RequestOptions<TBody>,
  ): Promise<TResponse> {
    try {
      const requestMethod = method.toUpperCase();
      const url = this.buildUrl(path, options?.query);
      const headers = new Headers(this.defaultHeaders);

      if (options?.headers) {
        const optionHeaders = new Headers(options.headers);
        optionHeaders.forEach((value, key) => headers.set(key, value));
      }

      if (["POST", "PUT", "PATCH", "DELETE"].includes(requestMethod) && !headers.has("Idempotency-Key")) {
        headers.set("Idempotency-Key", crypto.randomUUID());
      }
      if (options?.auth) {
        const token = options.authToken ?? (await this.getAuthToken?.());

        if (!token) {
          throw new ApiError({
            status: 401,
            message: "No session token found",
            url,
            method: requestMethod,
          });
        }

        headers.set("Authorization", `Bearer ${token}`);
      }
      const requestInit: RequestInit & { next?: NextFetchConfig } = {
        method: requestMethod,
        headers,
        cache: options?.cache,
        signal: options?.signal,
      };
      if (options?.next || options?.revalidate !== undefined) {
        requestInit.next = {
          ...(options.next ?? {}),
          ...(options.revalidate !== undefined
            ? { revalidate: options.revalidate }
            : {}),
        };
      }
      if (!isNil(options?.body)) {
        const body = options?.body as unknown;
        if (isBodyInit(body)) {
          requestInit.body = body;
        } else {
          requestInit.body = JSON.stringify(body);
          if (!headers.has("Content-Type")) {
            headers.set("Content-Type", "application/json");
          }
        }
      }
      const fetchFn = this.customFetchFn ?? fetch;
      const response = await fetchFn(url, requestInit);
      if (!response.ok) {
        throw await this.buildApiError(response, url, requestMethod);
      }

      return this.parseResponse<TResponse>(response, options?.parseAs ?? "json");
    } catch (error) {
      console.error("Error in request", error);
      throw error;
    }
  }

  private buildUrl(path: string, query?: QueryParams): string {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const url = new URL(`${this.baseUrl}${normalizedPath}`);

    if (!query) {
      return url.toString();
    }

    Object.entries(query).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((item) => {
          if (!isNil(item)) {
            url.searchParams.append(key, String(item));
          }
        });
        return;
      }

      if (!isNil(value)) {
        url.searchParams.append(key, String(value));
      }
    });

    return url.toString();
  }

  private async parseResponse<TResponse>(
    response: Response,
    parseAs: ResponseParser,
  ): Promise<TResponse> {
    if (parseAs === "void" || response.status === 204) {
      return undefined as TResponse;
    }

    if (parseAs === "text") {
      return (await response.text()) as TResponse;
    }

    const contentType = response.headers.get("content-type") ?? "";

    if (!contentType.includes("application/json")) {
      const fallbackText = await response.text();
      return fallbackText as TResponse;
    }

    return (await response.json()) as TResponse;
  }

  private async buildApiError(
    response: Response,
    url: string,
    method: string,
  ): Promise<ApiError> {
    const contentType = response.headers.get("content-type") ?? "";
    let message = response.statusText || "Request failed";
    let details: unknown;

    if (contentType.includes("application/json")) {
      const payload = await response.json().catch(() => undefined);
      if (payload && typeof payload === "object") {
        const record = payload as Record<string, unknown>;
        if (typeof record.message === "string" && record.message.length > 0) {
          message = record.message;
        }
        details = record.details ?? payload;
      }
    } else {
      const text = await response.text().catch(() => "");
      if (text) {
        message = text;
      }
    }

    return new ApiError({
      status: response.status,
      message,
      details,
      url,
      method,
    });
  }
}
