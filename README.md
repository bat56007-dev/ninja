# 旅遊忍者村

動漫風（忍者村風格）的 3D 美食旅遊地圖，單一 HTML 檔，用 Three.js 畫出縣市地形，把自己去過、想去的地點放成小建築。

## 主要功能

- **3D 斜俯視地圖**：約 48 度鏡頭，拖曳移動、滾輪縮放，有日夜變化
- **縣市切換**：桃園、台北、新北、台中、台南、高雄，各縣市有真實區界、手描主要道路和河流
- **新增地點**：輸入店名查位置並選候選結果，找不到可直接在地圖上點位置
- **標籤建築**：美食、旅遊規劃、住宿、自訂，各有不同造型；可設定「家」並一鍵回家
- **去過／想去**、標籤篩選（可複選）
- **地點小卡**：評分、心得、日期、照片，可用 Google 地圖開啟
- **旅程**：命名加日期，點旅程只亮出該趟去過的地點
- **路線規劃**：依序點 A → B → C 畫出方向線（不存檔）

## 檔案結構

```
index.html         整個網頁（HTML、CSS、JS 和縣市邊界資料都在裡面）
data/places.json   匯出的地點資料
data/trips.json    匯出的旅程資料
```

## 資料格式

`data/places.json` 是地點陣列，每個地點：

| 欄位 | 說明 |
|---|---|
| `id` | 地點 id |
| `name` / `address` | 名稱、地址 |
| `lat` / `lng` | 座標 |
| `county` | 所屬縣市（`taoyuan`、`taipei`、`newtaipei`、`taichung`、`tainan`、`kaohsiung`） |
| `tag` | 標籤（美食、旅遊規劃、住宿、自訂文字） |
| `home` | 是否為家 |
| `status` | `visited` 去過、`want` 想去 |
| `rating` / `note` / `date` | 評分、心得、日期 |
| `photo` | 照片（存在 Claude 頁面的 assets，本 repo 不含照片） |
| `trips` | 所屬旅程 id 陣列 |
| `approx` | 位置是否為大約 |
| `addedBy` / `createdAt` / `updatedAt` | 新增者、建立與更新時間（毫秒） |

`data/trips.json` 是旅程陣列，目前是空的。

## 注意：依賴 Claude 頁面

這份程式原本跑在 Claude 頁面（Claude artifact）上，用到下面這些頁面平台的功能：

- **資料庫存檔**：地點和旅程存在頁面內建資料庫（`places`、`trips` 兩個 collection）
- **照片**：上傳到頁面的 assets
- **查位置**：呼叫頁面內的 Claude 上網搜尋店名座標

直接用 GitHub Pages 或本機開 `index.html` 時，這些功能不會運作，只能看地圖畫面，也不會自動載入 `data/` 裡的地點。要獨立使用，需要把存檔改成 localStorage 或其他後端，並把查位置改成地理編碼 API。

縣市切換和日夜設定存在瀏覽器的 localStorage，不受影響。
