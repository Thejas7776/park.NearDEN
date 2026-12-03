-- DropForeignKey
ALTER TABLE "ParkingListing" DROP CONSTRAINT "ParkingListing_localityId_fkey";

-- AlterTable
ALTER TABLE "ParkingListing" ALTER COLUMN "localityId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "ParkingListing" ADD CONSTRAINT "ParkingListing_localityId_fkey" FOREIGN KEY ("localityId") REFERENCES "Locality"("id") ON DELETE SET NULL ON UPDATE CASCADE;
