/**
 * [Step 1] 根佈局元件 (Root Layout)
 * - 整個 App 的最外層，只負責 HTML 結構，不處理認證或業務邏輯。
 * - <Outlet />：React Router 會在這裡渲染目前路由對應的頁面。
 * - <Meta /> / <Links /> / <Scripts />：由 React Router 注入 meta、CSS、JS。
 * - ScrollRestoration：讓導頁後捲動位置還原。
 */
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

export default function App() {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <link rel="preconnect" href="https://cdn.shopify.com/" />
        <link
          rel="stylesheet"
          href="https://cdn.shopify.com/static/fonts/inter/v4/styles.css"
        />
        <Meta />
        <Links />
      </head>
      <body>
        <Outlet />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
