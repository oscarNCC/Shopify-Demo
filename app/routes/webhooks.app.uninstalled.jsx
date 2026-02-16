/**
 * [Step 5] Webhook：訂閱 app/uninstalled。
 * - 商家卸載 App 時，Shopify 會 POST 到此路由。
 * - 刪除該 shop 的所有 Session，清理 accessToken 等授權資料。
 * - 注意：此 webhook 可能被呼叫多次或已在卸載後才送達，故需檢查 session 是否存在再刪除。
 */
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }) => {
  const { shop, session, topic } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  if (session) {
    await db.session.deleteMany({ where: { shop } });
  }

  return new Response();
};
