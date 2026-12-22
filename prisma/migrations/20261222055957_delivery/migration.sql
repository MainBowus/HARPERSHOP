-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "command" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "command" TEXT NOT NULL DEFAULT '';
