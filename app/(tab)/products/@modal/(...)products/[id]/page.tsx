import db from "@/lib/db";
import { PhotoIcon } from "@heroicons/react/24/solid";
import { notFound } from "next/navigation";
import Image from "next/image";
import CloseButton from "./close-button";
import { formatToTimeAgo, formatToWon } from "@/lib/utils";

async function getProductInfo(id: number) {
  const product = await db.product.findUnique({
    where: {
      id,
    },
  });
  return product;
}

export default async function Modal({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (isNaN(id)) {
    return notFound();
  }

  const product = await getProductInfo(id);
  if (!product) {
    return notFound();
  }

  return (
    <div className="absolute w-full h-full z-50 flex items-center justify-center bg-black bg-opacity-70 left-0 top-0">
      <CloseButton />
      <a href={`/products/${id}`} aria-label={`${product.title} 상세 페이지로 이동`} className="text-white max-w-screen-sm h-1/2 w-2/3 flex flex-col gap-3 justify-center bg-neutral-800 p-3 rounded-md">
        <div className="relative aspect-square max-w-full overflow-hidden bg-neutral-700 text-neutral-200 rounded-md flex justify-center items-center">
          {!product.photo ? (
            <PhotoIcon className="h-28" />
          ) : (
            <Image
              src={`${product.photo.replace(/\/+$/, "")}/public`}
              alt={product.title}
              fill
              className="object-cover"
            />
          )}
        </div>
        <div className="flex flex-col gap-3 p-2">
          <div className="flex justify-between">
            <div className="flex flex-col">
              <span className="text-xl font-semibold">{product.title}</span>
              <span className="text-md">{product.description}</span>
            </div>
            <div>{formatToTimeAgo(product.created_at.toString())}</div>
          </div>

          <span className="text-2xl font-bold">
            {formatToWon(product.price)}원
          </span>
        </div>
      </a>
    </div>
  );
}
