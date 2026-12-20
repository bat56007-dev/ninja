// 旅遊忍者村：原程式（bat56007-dev/ninja 的 index.html）原樣執行，
// 只把存檔/照片/查位置三個平台相依改接到 Space 後端。
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { bytesToBase64 } from "@hatch/space-sdk/client";
import { api } from "./api";
import { MARKUP } from "./markup";
import { initVillage } from "./village.js";
import "./village.css";

async function blobToBase64(blob: Blob): Promise<string> {
  return bytesToBase64(new Uint8Array(await blob.arrayBuffer()));
}

export function App() {
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    initVillage({
      THREE,
      getState: () => api.getState({}),
      put: (col, id, data) =>
        col === "places" ? api.putPlace({ id, data }) : api.putTrip({ id, data }),
      remove: (col, id) =>
        col === "places" ? api.deletePlace({ id }) : api.deleteTrip({ id }),
      search: async (q, county) => (await api.searchPlace({ q, county })).candidates,
      uploadPhoto: async (blob) =>
        api.uploadPhoto({
          dataBase64: await blobToBase64(blob),
          contentType: blob.type || "image/jpeg",
        }),
      deletePhoto: (key) => api.deletePhoto({ key }),
    });
  }, []);

  return <div dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}
