import ProductForm from "@/components/product-form";
import db from "@/lib/db";
import getSession from "@/lib/session";
import { notFound, redirect } from "next/navigation";

export const metadata = { title: "상품 수정" };

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session.id) redirect("/login");
  const id = Number(params.id);
  if (!Number.isSafeInteger(id)) notFound();
  const product = await db.product.findFirst({
    where: { id, userId: session.id },
    select: { id: true, title: true, price: true, description: true, photo: true },
  });
  if (!product) notFound();

  return <ProductForm product={product} />;
}
