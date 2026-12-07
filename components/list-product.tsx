import Link from "next/link";
import Image from "next/image";
import { formatToTimeAgo, formatToWon } from "@/lib/utils";
import ProductMenu from "./product-menu";

interface ListProductProps {
  title: string;
  price: number;
  created_at: Date;
  photo: string | null;
  id: number;
  isOwner: boolean;
}

export default function ListProduct({
  title,
  price,
  created_at,
  photo,
  id,
  isOwner,
}: ListProductProps) {
  return (
    <div className="flex gap-5">
      <Link href={`/products/${id}`} className="shrink-0">
        <div className="relative size-28 shrink-0 rounded-md overflow-hidden">
          {photo ? (
            <Image
              fill
              src={`${photo.replace(/\/+$/, "")}/avatar`}
              alt={title}
              quality={100}
              className="object-cover"
            />
          ) : null}
        </div>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1 *:text-white">
        <div className="flex justify-between items-center gap-2">
          <Link
            href={`/products/${id}`}
            className="min-w-0 flex-1 truncate text-lg text-white"
          >
            {title}
          </Link>
          {isOwner ? <ProductMenu id={id} /> : null}
        </div>

        <span className="text-sm text-neutral-500">
          {formatToTimeAgo(created_at.toString())}
        </span>
        <span className="text-lg font-semibold">{formatToWon(price)}원</span>
      </div>
    </div>
  );
}
