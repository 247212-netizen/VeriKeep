import { handler, ok, readJson } from "@/lib/api";
import { requireApiUser } from "@/lib/permissions";
import { productUpdateSchema } from "@/validations/product";
import { getProduct, updateProduct, removeProduct } from "@/services/productService";

export const GET = handler(async (req, ctx) => {
  const user = await requireApiUser();
  const { id } = await ctx.params;
  return ok(await getProduct(user, id));
});

export const PUT = handler(async (req, ctx) => {
  const user = await requireApiUser(["customer", "admin"]);
  const { id } = await ctx.params;
  const data = productUpdateSchema.parse(await readJson(req));
  return ok(await updateProduct(user, id, data));
});

export const DELETE = handler(async (req, ctx) => {
  const user = await requireApiUser(["customer", "admin"]);
  const { id } = await ctx.params;
  return ok(await removeProduct(user, id));
});
