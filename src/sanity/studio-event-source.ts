import { EventSource } from "eventsource";

type Options = {
  withCredentials?: boolean;
  headers?: Record<string, string>;
};

// Use the same stream implementation as @sanity/client for Studio's remaining
// legacy listener. It dispatches a reconnect event through onerror without
// also reporting a recoverable read failure to the Next.js error overlay.
export default class StudioEventSource extends EventSource {
  constructor(url: string | URL, { headers, withCredentials }: Options = {}) {
    super(url, {
      withCredentials,
      fetch: (input, init) =>
        fetch(input, { ...init, headers: { ...init.headers, ...headers } }),
    });
  }
}
