const nodeCodes = new Set([
  "ENOTFOUND",
  "EAI_AGAIN",
  "ECONNRESET",
  "ETIMEDOUT",
  "UND_ERR_CONNECT_TIMEOUT",
]);

// True when Sanity could not be reached. An answer from Sanity, even an error, is final.
export function isNetworkFailure(error: unknown) {
  if (!(error instanceof Error)) return false;
  if ("statusCode" in error) {
    // Cloudflare answers with its own 52x or 530 status when it cannot reach a host.
    const status = Number(error.statusCode);
    return status >= 520 && status <= 530;
  }
  // Node's fetch wraps DNS and connection failures in a TypeError.
  const cause = error.cause instanceof Error ? error.cause : error;
  if ("code" in cause && nodeCodes.has(String(cause.code))) return true;
  // The Workers runtime gives no code, and reports an unreachable host as a timeout.
  return cause.name === "TimeoutError" || cause.message.startsWith("Network connection ");
}
