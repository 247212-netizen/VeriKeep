import { Product, Warranty, Claim, ServiceRequest } from "@/models";
import { ApiError } from "@/lib/api";
import { escapeRegex } from "@/lib/utils";
import { createWarrantyForProduct, decorateWarranty, currentWarrantyFor } from "./warrantyService";
import { notify } from "./notificationService";

export async function registerProduct(user, data) {
  const duplicate = await Product.findOne({ brand: data.brand, serialNumber: data.serialNumber.toUpperCase() })
    .collation({ locale: "en", strength: 2 })
    .lean();
  if (duplicate) {
    throw new ApiError(
      409,
      String(duplicate.ownerId) === user.id
        ? "You have already registered a product with this serial number."
        : "This serial number is already registered. Contact support if you believe this is a mistake.",
      { serialNumber: ["Serial number already registered"] }
    );
  }

  const product = await Product.create({
    ownerId: user.id,
    productName: data.productName,
    brand: data.brand,
    model: data.model,
    category: data.category,
    serialNumber: data.serialNumber,
    purchaseDate: new Date(data.purchaseDate),
    seller: data.seller || undefined,
    purchasePrice: data.purchasePrice,
    invoiceUrl: data.invoiceUrl || undefined,
    notes: data.notes || undefined,
  });

  let warranty;
  try {
    warranty = await createWarrantyForProduct(product, {
      months: data.warrantyMonths,
      provider: data.warrantyProvider,
      coverageNotes: data.coverageNotes,
    });
  } catch (err) {
    await Product.deleteOne({ _id: product._id }); // keep product and warranty consistent
    throw err;
  }

  await notify(user.id, {
    title: "Product registered",
    message: `${product.productName} is registered. Warranty ${warranty.warrantyCode} is ${
      warranty.verification === "verified" ? "active" : "awaiting verification"
    }.`,
    type: "warranty",
    relatedRecordId: warranty._id,
    link: `/dashboard/warranties/${warranty._id}`,
  });
  return { product, warranty };
}

/** List products with their current warranty attached. Admin sees all, customer only their own. */
export async function listProducts(user, { q, category, status, page = 1, limit = 50, ownerId } = {}) {
  const filter = { isArchived: false };
  if (user.role !== "admin") filter.ownerId = user.id;
  else if (ownerId) filter.ownerId = ownerId;
  if (category) filter.category = category;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ productName: rx }, { brand: rx }, { model: rx }, { serialNumber: rx }, { seller: rx }];
  }
  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(user.role === "admin" ? { path: "ownerId", select: "name email" } : [])
      .lean(),
    Product.countDocuments(filter),
  ]);
  const warranties = await Warranty.find({ productId: { $in: items.map((p) => p._id) } }).lean();
  const now = new Date();
  let rows = items.map((p) => {
    const list = warranties.filter((w) => String(w.productId) === String(p._id)).sort((a, b) => a.startDate - b.startDate);
    const covering = list.find((w) => new Date(w.startDate) <= now && new Date(w.endDate) >= now) || list[list.length - 1];
    return { ...p, warranty: decorateWarranty(covering, user.reminderDays) };
  });
  if (status) rows = rows.filter((r) => r.warranty?.status === status);
  return { items: rows, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getProduct(user, id) {
  const filter = { _id: id };
  if (user.role !== "admin") filter.ownerId = user.id;
  const product = await Product.findOne(filter).populate("ownerId", "name email").lean();
  if (!product) throw new ApiError(404, "Product not found.");
  const [warranties, claims, services] = await Promise.all([
    Warranty.find({ productId: id }).sort({ startDate: 1 }).lean(),
    Claim.find({ productId: id }).sort({ createdAt: -1 }).lean(),
    ServiceRequest.find({ productId: id }).sort({ createdAt: -1 }).lean(),
  ]);
  const current = await currentWarrantyFor(id);
  return {
    product,
    warranty: decorateWarranty(current),
    warranties: warranties.map((w) => decorateWarranty(w)),
    claims,
    services,
  };
}

export async function updateProduct(user, id, data) {
  const filter = { _id: id };
  if (user.role !== "admin") filter.ownerId = user.id;
  const product = await Product.findOne(filter);
  if (!product) throw new ApiError(404, "Product not found.");
  Object.entries(data).forEach(([k, v]) => {
    if (v !== undefined) product[k] = v === "" ? undefined : v;
  });
  await product.save();

  // A newly attached invoice serves as proof of purchase for pending warranties.
  if (data.invoiceUrl) {
    await Warranty.updateMany({ productId: product._id, verification: "pending" }, { verification: "verified" });
  }
  return product;
}

/** Products with claim/service history are archived instead of deleted, to keep records intact. */
export async function removeProduct(user, id) {
  const filter = { _id: id };
  if (user.role !== "admin") filter.ownerId = user.id;
  const product = await Product.findOne(filter);
  if (!product) throw new ApiError(404, "Product not found.");
  const openClaim = await Claim.exists({ productId: id, status: { $in: ["submitted", "under_review", "needs_info", "approved"] } });
  if (openClaim) throw new ApiError(422, "This product has an open claim and cannot be removed.");
  const hasHistory = (await Claim.exists({ productId: id })) || (await ServiceRequest.exists({ productId: id }));
  if (hasHistory) {
    product.isArchived = true;
    await product.save();
    return { archived: true };
  }
  await Warranty.deleteMany({ productId: id });
  await product.deleteOne();
  return { deleted: true };
}
