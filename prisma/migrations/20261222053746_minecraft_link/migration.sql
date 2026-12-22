/*
  Warnings:

  - A unique constraint covering the columns `[minecraftUuid]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[linkCode]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "linkCode" TEXT,
ADD COLUMN     "linkExpires" TIMESTAMP(3),
ADD COLUMN     "minecraftUuid" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_minecraftUuid_key" ON "User"("minecraftUuid");

-- CreateIndex
CREATE UNIQUE INDEX "User_linkCode_key" ON "User"("linkCode");
