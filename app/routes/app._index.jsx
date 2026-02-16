/**
 * 產品管理首頁（App 內嵌主頁）
 * [Step 1] React Hooks、Loader/Action、useFetcher
 * [Step 2] GraphQL Query（PRODUCTS_QUERY）、admin.graphql()
 * [Step 3] Polaris / s-* 元件（s-page, s-section, s-button, s-text-field...）
 * [Step 4] App Bridge：useAppBridge、toast、intents.invoke
 */
import { useEffect, useState } from "react";
import { useLoaderData, useFetcher, useRevalidator } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";

/** [Step 2] Shopify Admin API - 查詢產品列表的 GraphQL Query（含分頁、variants） */
const PRODUCTS_QUERY = `#graphql
  query productsList($first: Int!, $after: String) {
    products(first: $first, after: $after, sortKey: CREATED_AT, reverse: true) {
      edges {
        node {
          id
          title
          handle
          status
          totalInventory
          createdAt
          variants(first: 5) {
            edges {
              node {
                id
                price
                sku
              }
            }
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

/** [Step 1] Loader：頁面載入時在伺服器執行，取得產品與統計後供 useLoaderData() 使用 */
export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  /** [Step 2] 呼叫 Admin API GraphQL，傳入變數 first / after */
  const response = await admin.graphql(PRODUCTS_QUERY, {
    variables: { first: 50, after: null },
  });
  const json = await response.json();
  const edges = json.data?.products?.edges ?? [];
  const products = edges.map((e) => e.node);
  const pageInfo = json.data?.products?.pageInfo ?? {};

  const totalInventory = products.reduce(
    (sum, p) => sum + (p.totalInventory ?? 0),
    0,
  );
  const activeProducts = products.filter((p) => p.status === "ACTIVE").length;
  const totalProducts = products.length;

  // 平均售價：從每個產品第一個 variant 的 price 計算（price 為字串如 "10.00"）
  const prices = products
    .map((p) => p.variants?.edges?.[0]?.node?.price)
    .filter(Boolean)
    .map((price) => parseFloat(price));
  const avgPrice =
    prices.length > 0
      ? prices.reduce((sum, n) => sum + n, 0) / prices.length
      : 0;
  const activeRate =
    totalProducts > 0 ? Math.round((activeProducts / totalProducts) * 100) : 0;

  return {
    products,
    pageInfo,
    stats: {
      totalProducts,
      totalInventory,
      activeProducts,
      avgPrice,
      activeRate,
    },
  };
};

export default function Index() {
  /** [Step 1] useLoaderData：取得 loader 回傳的 products、stats */
  const { products, stats } = useLoaderData();
  /** [Step 1] useFetcher：提交表單但不導頁，結果在 fetcher.data */
  const fetcher = useFetcher();
  /** [Step 1] useRevalidator：手動觸發重新執行 loader，以刷新產品列表 */
  const revalidator = useRevalidator();
  /** [Step 4] App Bridge 實例：用來顯示 Toast、呼叫 Admin 的 Intent（如編輯產品） */
  const shopify = useAppBridge();
  /** [Step 1] useState：受控表單欄位 */
  const [title, setTitle] = useState("");
  const [vendor, setVendor] = useState("");

  const isSubmitting =
    fetcher.state === "submitting" && fetcher.formMethod === "POST";

  /** [Step 1] useEffect：建立成功時顯示 Toast、清空表單、重新載入資料 */
  useEffect(() => {
    if (fetcher.data?.product?.id) {
      shopify.toast.show("產品已建立");
      setTitle("");
      setVendor("");
      revalidator.revalidate();
    }
  }, [fetcher.data?.product?.id, shopify, revalidator]);

  /** [Step 1] useEffect：API 回傳錯誤時用 Toast 顯示錯誤訊息 */
  useEffect(() => {
    if (fetcher.data?.error) {
      shopify.toast.show(fetcher.data.error || "建立失敗", { isError: true });
    }
  }, [fetcher.data?.error, shopify]);

  /** [Step 1] 表單送出：用 fetcher.submit 以 POST 送到 /api/products，不整頁導向 */
  const handleCreate = (e) => {
    e?.preventDefault();
    fetcher.submit(
      { title: title.trim() || "New Product", vendor: vendor.trim() || "" },
      { method: "POST", action: "/api/products" },
    );
  };

  return (
    /** [Step 3] s-page：Shopify 設計系統的頁面容器，heading 顯示在頂部 */
    <s-page heading="產品管理">
      {/* [Step 3] slot="primary-action" 會出現在頁面右上角主要操作區 */}
      <s-button
        slot="primary-action"
        onClick={() =>
          document.getElementById("new-product-form")?.requestSubmit()
        }
      >
        新增產品
      </s-button>

      {/* [Step 3] s-section / s-stack / s-box / s-text：統計區塊，Polaris 風格卡片 */}
      <s-section heading="統計">
        <s-stack direction="block" gap="base">
          <s-stack direction="inline" gap="large">
            <s-box
              padding="large"
              borderWidth="base"
              borderRadius="base"
              background="subdued"
              minWidth="160px"
            >
              <s-text variant="bodySm" tone="subdued">
                產品總數
              </s-text>
              <s-text variant="heading2xl">{stats.totalProducts}</s-text>
              <s-text variant="bodySm" tone="subdued">
                {stats.totalProducts} 個產品
              </s-text>
            </s-box>
            <s-box
              padding="large"
              borderWidth="base"
              borderRadius="base"
              background="subdued"
              minWidth="160px"
            >
              <s-text variant="bodySm" tone="subdued">
                總庫存量
              </s-text>
              <s-text variant="heading2xl">{stats.totalInventory}</s-text>
              <s-text variant="bodySm" tone="subdued">
                {stats.totalInventory.toLocaleString()} 件
              </s-text>
            </s-box>
          </s-stack>
          <s-stack direction="inline" gap="large">
            <s-box
              padding="large"
              borderWidth="base"
              borderRadius="base"
              background="subdued"
              minWidth="160px"
            >
              <s-text variant="bodySm" tone="subdued">
                平均售價
              </s-text>
              <s-text variant="heading2xl">
                ${stats.avgPrice.toFixed(2)}
              </s-text>
            </s-box>
            <s-box
              padding="large"
              borderWidth="base"
              borderRadius="base"
              background="subdued"
              minWidth="160px"
            >
              <s-text variant="bodySm" tone="subdued">
                上架率
              </s-text>
              <s-text variant="heading2xl">{stats.activeRate}%</s-text>
              <s-text variant="bodySm" tone="subdued">
                {stats.activeProducts}/{stats.totalProducts} 上架
              </s-text>
            </s-box>
          </s-stack>
        </s-stack>
      </s-section>

      {/* [Step 3] 表單區：s-text-field 為設計系統的輸入框，value/onInput 受控 */}
      <s-section heading="新增產品">
        <form id="new-product-form" onSubmit={handleCreate}>
          <s-stack direction="block" gap="base">
            <s-stack direction="block" gap="tight">
              <s-text variant="bodyMd" fontWeight="semibold">
                標題
              </s-text>
              <s-text-field
                value={title}
                onInput={(e) => setTitle(e.target?.value ?? "")}
                placeholder="輸入產品標題"
                name="title"
              />
            </s-stack>
            <s-stack direction="block" gap="tight">
              <s-text variant="bodyMd" fontWeight="semibold">
                廠商（選填）
              </s-text>
              <s-text-field
                value={vendor}
                onInput={(e) => setVendor(e.target?.value ?? "")}
                placeholder="輸入廠商名稱"
                name="vendor"
              />
            </s-stack>
            <s-button type="submit" variant="primary" loading={isSubmitting}>
              建立產品
            </s-button>
          </s-stack>
        </form>
      </s-section>

      {/* 產品列表 */}
      <s-section heading="產品列表">
        {products.length === 0 ? (
          <s-paragraph tone="subdued">尚無產品，請使用上方表單新增。</s-paragraph>
        ) : (
          <s-box
            padding="base"
            borderWidth="base"
            borderRadius="base"
            background="subdued"
          >
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid #ccc" }}>
                  <th style={{ padding: "8px 12px" }}>標題</th>
                  <th style={{ padding: "8px 12px" }}>Handle</th>
                  <th style={{ padding: "8px 12px" }}>狀態</th>
                  <th style={{ padding: "8px 12px" }}>庫存</th>
                  <th style={{ padding: "8px 12px" }}>價格</th>
                  <th style={{ padding: "8px 12px" }}></th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const variant = product.variants?.edges?.[0]?.node;
                  return (
                    <tr
                      key={product.id}
                      style={{ borderBottom: "1px solid #eee" }}
                    >
                      <td style={{ padding: "8px 12px" }}>{product.title}</td>
                      <td style={{ padding: "8px 12px" }}>{product.handle}</td>
                      <td style={{ padding: "8px 12px" }}>{product.status}</td>
                      <td style={{ padding: "8px 12px" }}>
                        {product.totalInventory ?? 0}
                      </td>
                      <td style={{ padding: "8px 12px" }}>
                        {variant?.price ?? "—"}
                      </td>
                      <td style={{ padding: "8px 12px" }}>
                        {/* [Step 4] App Bridge Intent：開啟 Shopify Admin 原生「編輯產品」頁 */}
                        <s-button
                          variant="tertiary"
                          onClick={() => {
                            shopify.intents.invoke?.("edit:shopify/Product", {
                              value: product.id,
                            });
                          }}
                        >
                          編輯
                        </s-button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </s-box>
        )}
      </s-section>
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
