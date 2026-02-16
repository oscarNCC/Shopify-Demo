/**
 * [Step 1] 登入頁：Loader/Action 都呼叫 login(request)，處理「輸入 shop 網域 → 導向 Shopify OAuth」。
 * [Step 3] 使用 s-page、s-section、s-text-field、s-button 呈現表單。
 */
import { AppProvider } from "@shopify/shopify-app-react-router/react";
import { useState } from "react";
import { Form, useActionData, useLoaderData } from "react-router";
import { login } from "../../shopify.server";
import { loginErrorMessage } from "./error.server";

/** [Step 1] Loader：GET 登入頁時可能已有 shop 參數，login() 會處理並導向 OAuth */
export const loader = async ({ request }) => {
  const errors = loginErrorMessage(await login(request));

  return { errors };
};

/** [Step 1] Action：表單 POST 送出 shop 網域後，login() 導向 Shopify 授權頁 */
export const action = async ({ request }) => {
  const errors = loginErrorMessage(await login(request));

  return {
    errors,
  };
};

export default function Auth() {
  const loaderData = useLoaderData();
  const actionData = useActionData();
  const [shop, setShop] = useState("");
  const { errors } = actionData || loaderData;

  return (
    <AppProvider embedded={false}>
      <s-page>
        <Form method="post">
          <s-section heading="Log in">
            <s-text-field
              name="shop"
              label="Shop domain"
              details="example.myshopify.com"
              value={shop}
              onChange={(e) => setShop(e.currentTarget.value)}
              autocomplete="on"
              error={errors.shop}
            ></s-text-field>
            <s-button type="submit">Log in</s-button>
          </s-section>
        </Form>
      </s-page>
    </AppProvider>
  );
}
