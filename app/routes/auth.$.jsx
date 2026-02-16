/**
 * [Step 4] 捕獲所有 /auth/* 的請求（例如 /auth/callback、/auth/shopify 等）。
 * authenticate.admin(request) 會依路徑完成 OAuth 跳轉、驗證、寫入 Session，或拋出需登入的 response。
 */
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  await authenticate.admin(request);

  return null;
};

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
