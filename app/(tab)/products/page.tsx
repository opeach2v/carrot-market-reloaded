import ProductList from "@/components/product-list";
import db from "@/lib/db";
import { PlusIcon } from "@heroicons/react/24/solid";
import { Prisma } from "@prisma/client";
import Link from "next/link";
import { unstable_cache as nextCache } from "next/cache";

import getSession from "@/lib/session";

export const metadata = {
  title: "Home",
};

// export const dynamic = "force-dynamic";
// export const revalidate = 60;

const getCachedProducts = nextCache(getInitialProducts, ["home-products"], {
  tags: ["home-products"],
  revalidate: 300,
});

async function getInitialProducts() {
  const products = await db.product.findMany({
    select: {
      title: true,
      price: true,
      created_at: true,
      photo: true,
      id: true,
      userId: true,
    },
    take: 1,
    orderBy: {
      created_at: "desc",
    },
  });
  return products;
}

export type InitialProducts = Prisma.PromiseReturnType<
  typeof getInitialProducts
>;

export default async function ProductPage() {
  const [initialProducts, session] = await Promise.all([getCachedProducts(), getSession()]);

  return (
    <div>
      <ProductList InitialProducts={initialProducts} currentUserId={session.id} />
      <Link
        className="flex items-center justify-center bg-orange-500 rounded-full size-16 fixed bottom-24 right-8 text-white transition-colors hover:bg-orange-400"
        href="/products/add"
      >
        <PlusIcon className="size-10" />
      </Link>
    </div>
  );
}
