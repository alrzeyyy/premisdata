const API_URL = "https://export.arxiv.org/api/query";
let queue = Promise.resolve();
let nextRequestAt = 0;
let cooldownUntil = 0;

export function isArxivQueryRateLimited() {
  return Date.now() < cooldownUntil;
}

export function fetchArxivQuery(params: URLSearchParams, signal?: AbortSignal) {
  const request = queue.then(async () => {
    signal?.throwIfAborted();
    const delay = Math.max(nextRequestAt, cooldownUntil) - Date.now();
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
    signal?.throwIfAborted();
    const timeout = AbortSignal.timeout(10000);
    try {
      const response = await fetch(`${API_URL}?${params}`, {
        cache: "no-store",
        redirect: "error",
        signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
        headers: { "User-Agent": "PREMISDATA-ArXivRadar/1.0" },
      });
      if (response.status === 429 || response.status === 503) cooldownUntil = Date.now() + 15000;
      return { status: response.status, xml: response.ok ? await response.text() : "" };
    } finally {
      nextRequestAt = Date.now() + 3300;
    }
  });
  queue = request.then(() => undefined, () => undefined);
  return request;
}
