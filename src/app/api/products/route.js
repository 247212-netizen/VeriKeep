import { handler, ok, readJson } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { productSchema } from "@/validations/product";
import { listProducts, registerProduct } from "@/services/productService";

export const GET = handler(async (req) => {
  const user = await requireApiUser();
  const sp = req.nextUrl.searchParams;
  const data = await listProducts(user, {
    q: sp.get("q") || undefined,
    category: sp.get("category") || undefined,
    status: sp.get("status") || undefined,
    page: Math.max(1, Number(sp.get("page")) || 1),
    limit: Math.min(100, Number(sp.get("limit")) || 50),
  });
  return ok(data);
});

export const POST = handler(async (req) => {
  const user = await requireApiUser(["customer", "admin"]);
  const data = productSchema.parse(await readJson(req));
  const result = await registerProduct(user, data);
  return ok(result, 201);
});
