-- CreateEnum
CREATE TYPE "orderStatus" AS ENUM ('PENDDING', 'CANCEL', 'CONFRIM');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "imgKey" TEXT;
