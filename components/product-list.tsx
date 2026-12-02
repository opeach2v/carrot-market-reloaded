"use client";

import { InitialProducts } from "@/app/(tab)/products/page";
import ListProduct from "./list-product";
import { useState } from "react";
import { getMoreProducts } from "@/app/(tab)/products/actions";

interface ProductListProps {
  InitialProducts: InitialProducts;
}

export default function ProductList({ InitialProducts }: ProductListProps) {
  const [products, setProducts] = useState(InitialProducts);
  const [isLoading, setIsLoading] = useState(false);

  const onLoadMoreClick = async () => {
    setIsLoading(true);
    const newProducts = await getMoreProducts(1);
    setProducts((prev) => [...prev, ...newProducts]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col gap-5 p-5">
      {products.map((product) => (
        <ListProduct key={product.id} {...product} />
      ))}
      <button
        onClick={onLoadMoreClick}
        className="bg-orange-500 px-5 py-2.5 rounded-md text-white font-semibold"
        disabled={isLoading}
      >
        {isLoading ? "로딩중..." : "불러오기"}
      </button>
    </div>
  );
}
