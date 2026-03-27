import {
  useRequestEvent,
  useRequestHeaders,
  useRequestURL,
} from "nuxt/app";

export interface RequestContext {
  origin: string;
  path: string;
  userAgent?: string;
  acceptLanguage?: string;
  requestId?: string;
}

export const getRequestContext = (): RequestContext => {
  const event = useRequestEvent();
  console.log("🚀 ~ getRequestContext ~ event:", event)
  const url = useRequestURL();

  const headers = useRequestHeaders(["user-agent", "accept-language", "x-request-id"]);
  const userAgent = headers["user-agent"] ?? undefined;
  const acceptLanguage = headers["accept-language"] ?? undefined;
  const requestId = headers["x-request-id"] ?? undefined;

  return {
    origin: url.origin,
    path: url.pathname,
    userAgent,
    acceptLanguage,
    requestId,
  };
};


export const getForwardHeaders = () => useRequestHeaders(["cookie", "user-agent", "accept-language"]);
