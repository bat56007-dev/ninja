# 旅遊忍者村

火影忍者村風格的 3D 美食旅遊地圖：把去過、想去的地點蓋成村子裡的建築。
**去過 = 蓋好的建築，想去 = 蓋到一半的施工中建築**，這是整個村子的核心原則。

目前正式運行的版本是 **Muse Space**（TypeScript 全端 Space）；這個 repo 同步保存
該版本的完整原始碼，外加一個可直接用瀏覽器開啟的單檔版 `index.html`。

## 怎麼跑（clone 之後）

需要 Node.js 18 以上。單檔版不需要 build：

```bash
npm install   # 只裝公開套件；@hatch/space-sdk 走 repo 內的本地 shim，見下
npm start     # 開 http://localhost:5173
```

也可以直接用瀏覽器打開根目錄的 `index.html`（需要網路載入 three.js CDN、
Google Fonts 與查位置服務）。存檔存在瀏覽器 localStorage，照片以 data URL
一併保存；首次開啟會種入 `data/places.json` 的 6 個地點。

檢查 Space 原始碼型別：

```bash
npm run typecheck
```

### 關於 @hatch/space-sdk

`@hatch/space-sdk` 是 Muse 內部套件，**不在公開 npm 上**，直接 `npm install`
會找不到。所以 `package.json` 把它指向 repo 內的本地 shim
`vendor/space-sdk/`（`file:vendor/space-sdk`），只實作這個 repo 用到的介面
（`defineAction` / `z` / `Ctx`、`createActionClient` 等），讓安裝與
typecheck 在 Muse 之外也能跑。真正的 SDK 只存在於 Muse Space runtime；
`client/` + `server/` 的 Space 版要在 Muse 裡才跑得起來，在這個 repo 裡
是參考原始碼。可實際執行的入口是單檔版 `index.html`（`npm start`）。

## Muse Space 版（正式版）原始碼

`client/` + `server/` + `drizzle/` 是 Space 的原始碼：

- `client/src/village.js` — 3D 村莊主程式（Three.js 場景、UI 邏輯）
- `client/src/markup.ts` — body 標記與各縣市行政區邊界資料
- `client/src/village.css` — 忍者村美術樣式
- `client/src/App.tsx` — 把主程式的平台層（存檔／照片／查位置）接上 Space 後端
- `server/src/actions.ts` — 後端 actions：地點／旅程 CRUD、照片上傳、查位置
- `server/src/schema.ts`、`drizzle/` — SQLite 資料表（places / trips / meta）
- `server/src/seed.ts` — 首次啟動種入的地點（同 `data/places.json`）

Space 版的資料存在 Space 後端資料庫，照片存 blob storage，不依賴瀏覽器。

## 查位置

輸入店名新增地點時，用 OpenStreetMap Nominatim 查座標
（Space 版走 `server/src/actions.ts` 的 `searchPlace`，單檔版直接 fetch）。
冷門店名可能查不到，可以改在地圖上點位置手動放。

## 功能

- 3D 斜俯瞰地圖（約 48°），真實行政區邊界；縣市切換：桃園／台北／新北／台中／台南／高雄
- 新增地點：店名搜尋或在地圖上點位置；標籤分類（美食／旅遊規劃／住宿／自訂），各有專屬建築
- 去過 = 完工建築、想去 = 施工中建築（鷹架、吊車、工人）；想去改去過時有完工慶祝動畫
- 地點卡片：評分、筆記、日期、照片、Google Maps 連結；可設為「家」
- 篩選：分類標籤 + 去過／想去；日夜模式（自動／手動）
- 旅程管理、A→B→C 路線規劃箭頭（不存檔）
- 村子活起來：忍者裝扮小人散步、施工工人、拉麵攤蒸氣、市集排隊、河上小船、鳥群

## 資料

- `data/places.json` — 種子／匯出地點（6 個）
- `data/trips.json` — 旅程（目前為空）
