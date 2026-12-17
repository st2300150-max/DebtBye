# 債見 — 帳清了，才能說再見

給大學生小團體使用的免註冊分帳與還款追蹤 PWA。介面使用繁體中文及新台幣，內建示範群組、快速記帳、部分還款、結算文字與 PNG 圖卡、邀請碼、提醒文案與收據辨識 mock。

## 專案檔案

```text
.
├── .github/workflows/ci.yml
├── client/
│   ├── public/manifest.webmanifest
│   ├── src/{App.jsx,main.jsx,style.css}
│   ├── index.html
│   └── package.json
├── server/
│   ├── prisma/{schema.prisma,seed.js}
│   ├── src/{index.js,lib/settlement.js,routes/api.js}
│   ├── test/settlement.test.js
│   └── package.json
├── package.json
├── render.yaml
└── README.md
```

## 本地啟動

需求：Node.js 20+、npm。未設定資料庫時，前端仍使用瀏覽器 localStorage 示範資料，適合直接預覽 UI。

```bash
npm install
npm run dev
```

Vite 預設在 `http://localhost:5173`。若要本地使用 API/Prisma，於 `server/.env` 設定 `DATABASE_URL="postgresql://..."`，再執行 `npx prisma migrate dev --schema server/prisma/schema.prisma --name init`、`npx prisma db seed --schema server/prisma/schema.prisma`。快速檢查：`npm test`、`npm run check`、`npm run build`。

## 推送 GitHub

1. 在 GitHub 建立空白 repository。
2. 在本目錄執行 `git init`、`git add .`、`git commit -m "Build Jie Jian split app"`。
3. 設定遠端：`git remote add origin https://github.com/<你的帳號>/<repo>.git`。
4. 推送：`git branch -M main`、`git push -u origin main`。
5. GitHub Actions 會執行 Vite build、Node 語法檢查與結算演算法測試。

## Render Blueprint 部署

1. 登入 Render，選 **New → Blueprint**，連結剛推送的 GitHub repository。
2. Render 讀取根目錄 `render.yaml`，建立 Node Web Service 與 Managed PostgreSQL；確認資源後套用 Blueprint。Web Service 的 Root Directory 必須是 repository 根目錄（`.`），因為 npm workspaces 定義在根目錄 `package.json`；不可設為 `client` 或 `server`。
3. `DATABASE_URL` 由 Render 資料庫連線自動注入。`AI_API_KEY` 可先留空；目前辨識與文案使用內建 mock。若要接 OpenAI/Gemini Vision，需在 `/api/receipts` provider 區段完成 API 呼叫與回應映射，再於 Render 設定金鑰。
4. Build Command 執行 npm install/build，Start Command 執行 Prisma migrate deploy、seed 與 Express。部署完成後用 Render URL 開啟 PWA；健康檢查為 `/api/health`。

若 Render 已建立舊服務而非重新套用 Blueprint，請到 **Settings → Build & Deploy** 將 Root Directory 清空/設為 `.`，Build Command 設為 `npm install && npm run build`，再手動觸發 Deploy。`npm error No workspaces found` 表示該指令不是從含有根目錄 `package.json` 的位置執行；檢查 GitHub 上已包含根目錄 `package.json`、`client/package.json`、`server/package.json`，且 Root Directory 沒有指向子資料夾。Blueprint 更新後若 Dashboard 仍沿用舊 Build Command，也要在 Dashboard 一併改正。

## API

- `GET /api/health`, `GET /api/bootstrap`
- `GET /api/groups/:id/settlement`
- `POST /api/groups`, `POST /api/groups/:id/join`
- `POST /api/groups/:id/expenses`, `DELETE /api/groups/:id/expenses/:expenseId`
- `POST /api/groups/:id/repayments`
- `POST /api/receipts` (multipart `receipt`), `POST /api/ai/nudge`

## 結算說明

以整數新台幣分配每筆支出，付款人取得未能整除的餘數；每人淨額為墊付款減去個人分攤，還款會同步降低付款方欠款與收款方應收。債權人與債務人依金額配對產生轉帳。`server/test/settlement.test.js` 涵蓋交叉分帳、非全員參與、尾數及部分還款。

## 實作範圍

目前 UI 儲存資料於 localStorage，伺服器 API 的示範端點使用記憶體資料；Prisma schema、migration 部署入口及 seed 已提供。若要把正式 UI 寫入 PostgreSQL，需將 API 路由改接 Prisma，並增加登入/裝置識別及成員權限驗證。使用者上傳的收據僅記憶體處理，AI 金鑰預留而未呼叫外部模型。

