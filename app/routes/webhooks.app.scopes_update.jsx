/**
 * [Step 5] Webhook：訂閱 app/scopes_update。
 * - 商家在 Admin 變更 App 權限時，Shopify 會 POST 到此路由。
 * - 用 payload.current 更新該 Session 的 scope，讓後續 API 呼叫使用新權限。
 */
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }) => {
  const { payload, session, topic, shop } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);
  const current = payload.current;

  if (session) {
    await db.session.update({
      where: {
        id: session.id,
      },
      data: {
        scope: current.toString(),
      },
    });
  }

  return new Response();
};
