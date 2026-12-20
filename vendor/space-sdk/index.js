// Local shim: outside Muse there is no Space runtime to register actions
// with, so defineAction just returns the definition unchanged.
export { z } from "zod";

export function defineAction(def) {
  return def;
}
