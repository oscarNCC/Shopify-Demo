/**
 * [Step 5] Webhook：訂閱 products/update。
 * - Shopify 在產品更新時會 POST 到此路由；authenticate.webhook(request) 會驗證 HMAC 並解析 payload。
 * - 將 shop、topic、payload 寫入 WebhookEvent 表，供日後查詢或重試。
 */
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }) => {
  /** 驗證請求來自 Shopify（HMAC），並取得 payload、topic、shop */
  const { payload, topic, shop } = await authenticate.webhook(request);

  console.log(`[webhook] Received ${topic} for ${shop}`);

  try {
    await db.webhookEvent.create({
      data: {
        shop,
        topic,
        payload: typeof payload === "string" ? payload : JSON.stringify(payload),
      },
    });
  } catch (err) {
    console.error("[webhook] Failed to save products/update event:", err);
  }

  return new Response();
};
