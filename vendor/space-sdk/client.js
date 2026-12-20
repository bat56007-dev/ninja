// Local shim for @hatch/space-sdk/client. createActionClient POSTs
// { action, args } to ./actions like the real SDK; outside Muse there is
// no such endpoint, so calls will fail — use the standalone index.html
// (npm start) to actually run the village from this repo.
import { QueryClient } from "@tanstack/react-query";

export const spaceQueryClient = new QueryClient();

export function createActionClient() {
  return new Proxy(
    {},
    {
      get(_target, action) {
        return async (args) => {
          const res = await fetch("./actions", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ action, args }),
          });
          if (!res.ok) throw new Error("action " + String(action) + " failed: " + res.status);
          return res.json();
        };
      },
    },
  );
}

export function bytesToBase64(bytes) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}
