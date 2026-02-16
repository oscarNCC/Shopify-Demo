/**
 * API 路由：/api/products
 * [Step 1] GET 對應 loader、POST 對應 action（表單或 fetch 會觸發）。
 * [Step 2] GraphQL：productsList query（分頁）、productCreate mutation。
 *
 * 注意：首頁的產品列表來自 app._index.jsx 的 loader（直接向 Shopify 要資料），
 * 不是來自此檔。此檔的 loader 是給「GET /api/products」用的（例如用 fetch 取 JSON、分頁）。
 */
import { authenticate } from "../shopify.server";

/**
 * [Step 1] Loader = 此路由「載入時」在伺服器執行的函式；GET 請求會觸發 loader，回傳值即回應內容。
 * GET /api/products 時向 Shopify Admin API 取產品列表並回傳 JSON。
 */
export const loader = async ({ request }) => {
  try {
    const { admin } = await authenticate.admin(request);
    const url = new URL(request.url);
    const cursor = url.searchParams.get("cursor") ?? null;
    const limit = Math.min(Number(url.searchParams.get("limit")) || 20, 50);

    /** [Step 2] Admin API GraphQL Query：支援 first/after 分頁 */
    const response = await admin.graphql(
      `#graphql
      query productsList($first: Int!, $after: String) {
        products(first: $first, after: $after, sortKey: CREATED_AT, reverse: true) {
          edges {
            cursor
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
      }`,
      {
        variables: { first: limit, after: cursor },
      },
    );

    const json = await response.json();
    if (json.errors) {
      return Response.json(
        { error: "GraphQL error", details: json.errors },
        { status: 400 },
      );
    }

    return Response.json({
      products: json.data.products.edges.map((e) => e.node),
      pageInfo: json.data.products.pageInfo,
      edges: json.data.products.edges,
    });
  } catch (err) {
    if (err?.message?.includes("Unauthorized") || err?.status === 401) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("api.products loader:", err);
    return Response.json(
      { error: err?.message ?? "Server error" },
      { status: 500 },
    );
  }
};

/**
 * POST /api/products - 建立產品（[Step 1] Action 處理 POST）
 */
export const action = async ({ request }) => {
  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const { admin } = await authenticate.admin(request);
    let body;
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      body = await request.json();
    } else {
      /** [Step 1] 表單提交時為 FormData，從 formData.get 取欄位 */
      const formData = await request.formData();
      body = {
        title: formData.get("title") ?? "New Product",
        descriptionHtml: formData.get("descriptionHtml") ?? null,
        vendor: formData.get("vendor") ?? null,
      };
    }

    const title = body.title?.trim() || "New Product";

    /** [Step 2] Admin API GraphQL Mutation：productCreate，需處理 userErrors */
    const response = await admin.graphql(
      `#graphql
      mutation productCreate($product: ProductCreateInput!) {
        productCreate(product: $product) {
          product {
            id
            title
            handle
            status
            createdAt
            variants(first: 5) {
              edges {
                node {
                  id
                  price
                }
              }
            }
          }
          userErrors {
            field
            message
          }
        }
      }`,
      {
        variables: {
          product: {
            title,
            ...(body.descriptionHtml && { descriptionHtml: body.descriptionHtml }),
            ...(body.vendor && { vendor: body.vendor }),
          },
        },
      },
    );

    const result = await response.json();
    if (result.errors) {
      return Response.json(
        { error: "GraphQL error", details: result.errors },
        { status: 400 },
      );
    }

    const { productCreate } = result.data;
    if (productCreate.userErrors?.length > 0) {
      return Response.json(
        { error: "Validation failed", userErrors: productCreate.userErrors },
        { status: 400 },
      );
    }

    return Response.json({ product: productCreate.product });
  } catch (err) {
    if (err?.message?.includes("Unauthorized") || err?.status === 401) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("api.products action:", err);
    return Response.json(
      { error: err?.message ?? "Server error" },
      { status: 500 },
    );
  }
};
