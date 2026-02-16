/**
 * [Step 1] Node 後端：資料庫連線單例
 * - 使用 Prisma 作為 ORM，此檔建立並匯出單一 PrismaClient 實例。
 * - 開發環境下用 global 快取，避免 hot reload 時重複建立連線導致「too many connections」。
 * - 生產環境每次使用 new PrismaClient()（此處簡化，實務上也可依環境決定是否用 global）。
 */
import { PrismaClient } from "@prisma/client";

if (process.env.NODE_ENV !== "production") {
  if (!global.prismaGlobal) {
    global.prismaGlobal = new PrismaClient();
  }
}

const prisma = global.prismaGlobal ?? new PrismaClient();

export default prisma;
