-- AlterTable
ALTER TABLE "Topup" ADD COLUMN     "method" TEXT NOT NULL DEFAULT 'BANK',
ADD COLUMN     "rate" INTEGER NOT NULL DEFAULT 100;

-- CreateTable
CREATE TABLE "Promo" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "rate" INTEGER NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Promo_pkey" PRIMARY KEY ("id")
);
