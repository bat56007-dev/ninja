export interface VillageBridge {
  THREE: unknown;
  getState: () => Promise<{ places: unknown[]; trips: unknown[] }>;
  put: (col: string, id: string, data: Record<string, unknown>) => Promise<unknown>;
  remove: (col: string, id: string) => Promise<unknown>;
  search: (
    q: string,
    countyName: string,
  ) => Promise<
    { name: string; address: string; district: string; lat: number; lng: number; kind: string }[]
  >;
  uploadPhoto: (blob: Blob) => Promise<{ key: string; url: string }>;
  deletePhoto: (key: string) => Promise<unknown>;
}

export function initVillage(bridge: VillageBridge): void;
