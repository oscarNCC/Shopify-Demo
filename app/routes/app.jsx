/**
 * App 內嵌版佈局（/app 底下所有路由的父層）
 * [Step 3] s-app-nav、s-link：頂部導覽列，與 Admin 風格一致。
 * [Step 4] AppProvider：App Bridge 的 React 包裝，embedded + apiKey 讓 App 在 Admin 內嵌執行。
 */
import { Outlet, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";
import { authenticate } from "../shopify.server";

/** [Step 4] 進入 /app 前先驗證 session，並把 apiKey 傳給前端（App Bridge 需要） */
export const loader = async ({ request }) => {
  await authenticate.admin(request);

  // eslint-disable-next-line no-undef
  return { apiKey: process.env.SHOPIFY_API_KEY || "" };
};

export default function App() {
  const { apiKey } = useLoaderData();

  return (
    /** [Step 4] embedded：在 Shopify Admin iframe 內執行；apiKey 用於 App Bridge 通訊 */
    <AppProvider embedded apiKey={apiKey}>
      {/* [Step 3] 頂部導覽：s-app-nav 會呈現在 Admin 內嵌 App 的導覽區 */}
      <s-app-nav>
        <s-link href="/app">Home</s-link>
        <s-link href="/app/additional">Additional page</s-link>
      </s-app-nav>
      <Outlet />
    </AppProvider>
  );
}

// Shopify needs React Router to catch some thrown responses, so that their headers are included in the response.
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
