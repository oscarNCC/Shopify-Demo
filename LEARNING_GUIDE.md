# Shopifty Demo 學習指引

本指引依「五步驟學習路線圖」編排，讓你透過 **閱讀程式碼 + 註解** 系統化學習此 Shopify App 專案。建議按 Step 1 → 5 順序閱讀對應檔案。

---

## 閱讀前準備

- **專案根目錄**：`demo/`
- **主要程式碼**：`demo/app/`
- **建議**：用編輯器打開對應檔案，邊讀本指引邊看程式內的註解。

---

## Step 1：熟悉 React 和 Node.js 基礎

**目標**：理解專案如何用 React Hooks、Node.js ESM，以及 Remix 風格的 Loader / Action。

### 1.1 Node.js 與 ESM

| 檔案 | 說明 |
|------|------|
| `package.json` | `"type": "module"` 表示全專案使用 **ES Modules**（`import`/`export`）；`engines` 指定 Node 版本。 |
| `app/db.server.js` | Node 後端模組範例：單例 Prisma 客戶端、CommonJS 風格的 `global` 快取（開發時避免重複連線）。 |

**閱讀順序**：先看 `package.json` 的 `type` 與 `scripts`，再看 `app/db.server.js` 的註解。

### 1.2 React 與 Hooks

| 檔案 | 說明 |
|------|------|
| `app/root.jsx` | 整個 App 的 **根元件**：`<html>`、`<head>`、React Router 的 `<Outlet />`、`<Scripts />`。無商業邏輯，純結構。 |
| `app/routes/app._index.jsx` | **核心頁面**：示範 `useState`（表單欄位）、`useEffect`（toast / 重新驗證）、`useLoaderData`（loader 資料）、`useFetcher`（表單提交不換頁）、`useRevalidator`（重新跑 loader）。 |

**閱讀順序**：`app/root.jsx` → `app/routes/app._index.jsx`，對照檔案內「Step 1」註解。

### 1.3 Remix 風格：Loader 與 Action

| 檔案 | 說明 |
|------|------|
| `app/routes/app._index.jsx` | `loader`：伺服器端取得產品列表與統計；`export default` 元件用 `useLoaderData()` 消費。 |
| `app/routes/api.products.jsx` | `loader` = GET 產品列表；`action` = POST 建立產品。示範「路由即 API」的寫法。 |
| `app/routes/auth.login/route.jsx` | `loader` / `action` 都呼叫 `login(request)`，處理 OAuth 登入流程。 |

**概念**：
- **Loader**：頁面載入或導向時在伺服器執行，回傳的資料可用 `useLoaderData()` 取得。
- **Action**：表單 `method="post"` 或 `fetcher.submit(..., { method: "POST" })` 時在伺服器執行，結果可用 `useActionData()` 或 `fetcher.data`。

**閱讀順序**：先搞懂 `app._index.jsx` 的 `loader` 與表單如何用 `fetcher.submit` 呼叫 `action`，再看 `api.products.jsx` 的 loader/action 對應 GET/POST。

### 1.4 npm workspaces

| 檔案 | 說明 |
|------|------|
| `package.json` | `"workspaces": ["extensions/*"]`：根目錄管理多個套件，例如 `extensions/` 下的 App 擴充。**註：JSON 不支援註解，請直接閱讀該檔。** |

---

## Step 2：學習 GraphQL（Shopify Admin API）

**目標**：會寫 Query（查產品）、Mutation（建立產品），並在程式中使用回傳資料。

### 2.1 哪裡用 GraphQL

| 檔案 | 說明 |
|------|------|
| `app/routes/app._index.jsx` | 頂部 `PRODUCTS_QUERY`：查 `products`（含 variants、pageInfo）。`loader` 內 `admin.graphql(PRODUCTS_QUERY, { variables })`，解析 `json.data.products`。 |
| `app/routes/api.products.jsx` | **Loader**：同款 `productsList` query，支援 `cursor` / `limit` 分頁。**Action**：`productCreate` mutation，傳入 `ProductCreateInput!`，處理 `userErrors`。 |

**閱讀順序**：先讀 `app._index.jsx` 的 `PRODUCTS_QUERY` 與 loader 裡如何呼叫、解析；再讀 `api.products.jsx` 的 query 與 mutation 及錯誤處理。

### 2.2 GraphQL 型別與 Codegen

| 檔案 | 說明 |
|------|------|
| `.graphqlrc.js` | **GraphQL 設定**：指定 Admin API 版本、從 `app/**` 掃描 `#graphql` 字串、產出型別到 `app/types`。可選跑 `npm run graphql-codegen` 產生 TypeScript 型別。 |

**概念**：Shopify Admin API 以 GraphQL 為主；Query 讀取、Mutation 寫入，回應結構對應 schema，可用 codegen 提升型別安全。

---

## Step 3：掌握 Polaris / 設計系統（UI 元件）

**目標**：用 Shopify 官方設計語言（本專案為 **s-* 元件**）做出與後台一致的介面。

### 3.1 本專案使用的 UI 元件

| 檔案 | 說明 |
|------|------|
| `app/routes/app._index.jsx` | 大量 **s-*** 元件：`<s-page>`、`<s-section>`、`<s-stack>`、`<s-box>`、`<s-text>`、`<s-button>`、`<s-text-field>`、`<s-paragraph>`。用於統計卡片、表單、產品表格與按鈕。 |
| `app/routes/app.jsx` | `<s-app-nav>`、`<s-link>`：頂部導覽。 |
| `app/routes/auth.login/route.jsx` | 登入頁：`<s-page>`、`<s-section>`、`<s-text-field>`、`<s-button>`。 |

**概念**：`s-*` 為 Shopify 新設計系統的 Web Components，語意與 Polaris 對齊（例如 `variant="primary"`、`tone="subdued"`）。不需自己寫按鈕樣式，保持與 Admin 一致。

**閱讀順序**：打開 `app._index.jsx`，對照「Step 3」註解，從 `<s-page>` 到表單、表格的結構看一遍。

---

## Step 4：Shopify CLI 與 App Bridge 的互動

**目標**：理解開發指令、嵌入模式，以及 App Bridge 如何連接 Admin 與你的 App（Toast、Intent 跳轉）。

### 4.1 Shopify CLI

| 檔案 | 說明 |
|------|------|
| `package.json` | `dev`: `shopify app dev`（本地開發）、`deploy`: `shopify app deploy`、`config:link` / `config:use` / `env`：連結與管理 App 設定。設定檔為專案根目錄的 `shopify.app.toml`。（JSON 無註解，請直接看 `scripts` 區塊。） |

**閱讀**：看 `package.json` 的 `scripts` 區塊註解。

### 4.2 認證與 Session（後端）

| 檔案 | 說明 |
|------|------|
| `app/shopify.server.js` | **Shopify App 核心設定**：API Key/Secret、scopes、OAuth 前綴、**Session 存進 Prisma**、API 版本、App 分發型態。匯出 `authenticate`、`login`、`registerWebhooks` 等給路由使用。 |
| `app/routes/auth.$.jsx` | 所有 `/auth/*` 請求由此路由處理；`authenticate.admin(request)` 會完成 OAuth 或驗證既有 session。 |

**閱讀順序**：先讀 `shopify.server.js` 的註解（Step 4），再讀 `auth.$.jsx`。

### 4.3 App Bridge（前端與 Admin 通訊）

| 檔案 | 說明 |
|------|------|
| `app/routes/app.jsx` | `<AppProvider embedded apiKey={apiKey}>`：用 **App Bridge** 把 App 嵌在 Admin 內，並注入 `apiKey`。所有子路由都在此 context 下。 |
| `app/routes/app._index.jsx` | `useAppBridge()` 取得 `shopify` 物件：`shopify.toast.show()` 顯示原生 Toast；`shopify.intents.invoke("edit:shopify/Product", { value: product.id })` 開啟 Admin 產品編輯頁。 |

**概念**：App Bridge 負責「你的 App ↔ Shopify Admin」的溝通；Toast、Modal、Intent 都透過它，才能有原生體驗。

**閱讀順序**：`app.jsx` 的 `AppProvider` → `app._index.jsx` 的 `useAppBridge` 與 toast / intents 註解（Step 4）。

---

## Step 5：Webhook 處理與資料庫持久化

**目標**：會訂閱 Webhook、驗證請求、寫入資料庫，並理解 Session / Webhook 的儲存結構。

### 5.1 資料庫與 Prisma

| 檔案 | 說明 |
|------|------|
| `prisma/schema.prisma` | **Session**：存 OAuth 後的 shop、accessToken、scope、過期時間等。**WebhookEvent**：存 webhook 的 shop、topic、payload（JSON 字串）。 |
| `app/db.server.js` | 建立 Prisma 客戶端單例；開發環境用 `global` 避免 hot reload 時重複建立連線。 |

**閱讀順序**：`prisma/schema.prisma`（看兩個 model）→ `app/db.server.js` 註解。

### 5.2 Webhook 訂閱與處理

| 檔案 | 說明 |
|------|------|
| `app/routes/webhooks.products.update.jsx` | 訂閱 **products/update**：`authenticate.webhook(request)` 驗證 HMAC 並解析 payload，將 `shop`、`topic`、`payload` 寫入 `WebhookEvent`。 |
| `app/routes/webhooks.app.uninstalled.jsx` | 訂閱 **app/uninstalled**：商家卸載 App 時刪除該 shop 的 **Session**，清理授權資料。 |
| `app/routes/webhooks.app.scopes_update.jsx` | 訂閱 **app/scopes_update**：權限變更時，用 payload 的 `current` 更新該 session 的 `scope`。 |

**概念**：Webhook 由 Shopify 主動 POST 到你的網址；必須用 `authenticate.webhook(request)` 驗證來源，再依 topic 做對應邏輯（寫 DB、刪 Session、更新 scope）。

**閱讀順序**：依序讀三個 webhook 檔案的註解（Step 5），對照 `schema.prisma` 的 `Session` 與 `WebhookEvent`。

### 5.3 Session 儲存與 OAuth

| 檔案 | 說明 |
|------|------|
| `app/shopify.server.js` | `PrismaSessionStorage(prisma)`：OAuth 取得的 Session 與 Token 存進 `Session` 表，之後 `authenticate.admin(request)` 會從這裡讀。 |

---

## 建議閱讀路徑總覽

```
Step 1  React/Node
  → package.json, app/root.jsx, app/db.server.js
  → app/routes/app._index.jsx（loader / action / Hooks）
  → app/routes/api.products.jsx（GET/POST 對應 loader/action）
  → app/routes/auth.login/route.jsx

Step 2  GraphQL
  → app/routes/app._index.jsx（PRODUCTS_QUERY + loader）
  → app/routes/api.products.jsx（query + productCreate mutation）
  → .graphqlrc.js

Step 3  Polaris / UI
  → app/routes/app._index.jsx（s-* 元件）
  → app/routes/app.jsx（s-app-nav, s-link）
  → app/routes/auth.login/route.jsx

Step 4  CLI + App Bridge
  → package.json（scripts）
  → app/shopify.server.js
  → app/routes/auth.$.jsx
  → app/routes/app.jsx（AppProvider）
  → app/routes/app._index.jsx（useAppBridge, toast, intents）

Step 5  Webhook + DB
  → prisma/schema.prisma
  → app/db.server.js
  → app/routes/webhooks.products.update.jsx
  → app/routes/webhooks.app.uninstalled.jsx
  → app/routes/webhooks.app.scopes_update.jsx
  → app/shopify.server.js（PrismaSessionStorage）
```

---

## 程式碼註解標記說明

在程式碼中，重要段落會用以下標記標示對應的學習步驟，方便你對照本指引：

- `// [Step 1]`：React / Node / Loader / Action
- `// [Step 2]`：GraphQL Query / Mutation
- `// [Step 3]`：Polaris / s-* UI 元件
- `// [Step 4]`：Shopify CLI / 認證 / App Bridge
- `// [Step 5]`：Webhook / 資料庫 / Session 持久化

可善用編輯器「搜尋」功能搜尋 `[Step` 快速跳轉到各步驟相關註解。
