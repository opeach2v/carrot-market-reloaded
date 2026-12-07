"use server";

import db from "@/lib/db";
import getSession from "@/lib/session";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { productSchema } from "@/app/products/add/schema";

export async function deleteProduct(productId: string) {
  const session = await getSession();
  const id = Number(productId);
  if (!session.id || !Number.isSafeInteger(id)) {
    return { error: "삭제 권한이 없습니다." };
  }
  const result = await db.product.deleteMany({
    where: { id, userId: session.id },
  });
  if (!result.count) return { error: "상품이 없거나 삭제 권한이 없습니다." };

  revalidateTag("home-products");
  revalidatePath(`/products/${id}`);
  redirect("/products");
}

export async function updateProduct(id: number, formData: FormData) {
  const session = await getSession();
  if (!session.id || !Number.isSafeInteger(id)) {
    throw new Error("수정 권한이 없습니다.");
  }
  const result = productSchema.safeParse({
    photo: formData.get("photo"),
    title: formData.get("title"),
    price: formData.get("price"),
    description: formData.get("description"),
  });
  if (!result.success) return result.error.flatten();

  const updated = await db.product.updateMany({
    where: { id, userId: session.id },
    data: result.data,
  });
  if (!updated.count) throw new Error("상품이 없거나 수정 권한이 없습니다.");

  revalidateTag("home-products");
  revalidatePath(`/products/${id}`);
  redirect(`/products/${id}`);
}
