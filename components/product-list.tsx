"use client";

import { InitialProducts } from "@/app/(tab)/products/page";
import ListProduct from "./list-product";
import { useEffect, useRef, useState } from "react";
import { getMoreProducts } from "@/app/(tab)/products/actions";

interface ProductListProps {
  InitialProducts: InitialProducts;
  currentUserId?: number;
}

export default function ProductList({ InitialProducts, currentUserId }: ProductListProps) {
  const [products, setProducts] = useState(InitialProducts);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [isLastPage, setIsLastPage] = useState(false);
  const trigger = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    setProducts(InitialProducts);
    setPage(0);
    setIsLastPage(false);
  }, [InitialProducts]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      async (
        entries: IntersectionObserverEntry[],
        observer: IntersectionObserver,
      ) => {
        const element = entries[0];
        if (element.isIntersecting && trigger.current) {
          observer.unobserve(trigger.current);
          setIsLoading(true);
          const newProducts = await getMoreProducts(page + 1);
          if (newProducts.length !== 0) {
            setProducts((prev) => [...prev, ...newProducts]);
            setPage((prev) => prev + 1);
          } else {
            setIsLastPage(true);
          }

          setIsLoading(false);
        }
      },
      {
        threshold: 1.0,
        rootMargin: "0px 0px -100px 0px",
      },
    );
    if (trigger.current) {
      observer.observe(trigger.current);
    }
    return () => {
      observer.disconnect();
    };
  }, [page]);

  return (
    <div className="flex flex-col gap-5 p-5">
      {products.map((product) => (
        <ListProduct key={product.id} {...product} isOwner={currentUserId === product.userId} />
      ))}

      {!isLastPage ? (
        <span
          ref={trigger}
          className="text-sm font-semibold bg-transparent text-transparent w-fit mx-auto px-3 py-2 rounded-md hover:opacity-90 active:scale-95"
        >
          {isLoading ? "로딩중..." : "불러오기"}
        </span>
      ) : null}
    </div>
  );
}
