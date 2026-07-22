-- AlterTable
ALTER TABLE "lab_order_items" ADD COLUMN     "sample_collected_by" UUID,
ADD COLUMN     "sample_received_by" UUID;

-- AddForeignKey
ALTER TABLE "lab_order_items" ADD CONSTRAINT "lab_order_items_sample_collected_by_fkey" FOREIGN KEY ("sample_collected_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_order_items" ADD CONSTRAINT "lab_order_items_sample_received_by_fkey" FOREIGN KEY ("sample_received_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
