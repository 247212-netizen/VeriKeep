import { Warranty } from "@/models";
import { computeWarrantyStatus } from "./warrantyService";

export async function getPublicWarranty(code) {
  if (!/^WW-[A-Z0-9]{8}$/.test(String(code).toUpperCase())) return null;
  const w = await Warranty.findOne({ warrantyCode: String(code).toUpperCase() })
    .populate("productId", "productName brand model serialNumber")
    .lean();
  if (!w || !w.productId) return null;
  const serial = w.productId.serialNumber || "";
  return {
    warrantyCode: w.warrantyCode,
    type: w.type,
    status: computeWarrantyStatus(w),
    startDate: w.startDate,
    endDate: w.endDate,
    provider: w.provider,
    product: {
      productName: w.productId.productName,
      brand: w.productId.brand,
      model: w.productId.model,
      // Mask the serial so the public page cannot be used to harvest serials.
      serialNumber: serial.length > 4 ? `${"•".repeat(serial.length - 4)}${serial.slice(-4)}` : serial,
    },
  };
}
