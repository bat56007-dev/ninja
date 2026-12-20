// Local shim types for @hatch/space-sdk/client (see ../index.d.ts).
import type { QueryClient } from "@tanstack/react-query";
import type { z } from "zod";
import type { ActionsModule } from "./index";

export type ApiRequest<T extends ActionsModule, K extends keyof T> = z.infer<T[K]["request"]>;
export type ApiResponse<T extends ActionsModule, K extends keyof T> = z.infer<T[K]["response"]>;

export type ActionClient<T extends ActionsModule> = {
  [K in keyof T]: (args: ApiRequest<T, K>) => Promise<ApiResponse<T, K>>;
};

export declare function createActionClient<T extends ActionsModule>(): ActionClient<T>;
export declare const spaceQueryClient: QueryClient;
export declare function bytesToBase64(bytes: Uint8Array): string;
