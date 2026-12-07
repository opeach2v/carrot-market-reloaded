"use client";

import { updateProduct } from "@/app/products/[id]/actions";
import Button from "@/components/button";
import Input from "@/components/input";
import { PhotoIcon } from "@heroicons/react/24/solid";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { getUploadUrl, UploadProduct } from "@/app/products/add/actions";
import { zodResolver } from "@hookform/resolvers/zod";
import { ProductFormType, productSchema } from "@/app/products/add/schema";

export default function ProductForm({ product }: { product?: { id: number; title: string; price: number; description: string; photo: string | null } }) {
  const [preview, setPreview] = useState(product?.photo ? `${product.photo.replace(/\/+$/, "")}/public` : "");
  const [uploadUrl, setUploadUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isPreview, setIsPreview] = useState(Boolean(product?.photo));
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ProductFormType>({
    resolver: zodResolver(productSchema),
    defaultValues: product ? { title: product.title, price: product.price, description: product.description, photo: product.photo ?? "" } : undefined,
  });

  const onImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const {
      target: { files },
    } = event;
    if (!files?.length) {
      return;
    }
    const file = files[0];
    setUploadUrl("");
    setValue("photo", "");
    clearErrors("photo");
    const url = URL.createObjectURL(file);
    setPreview(url);
    setFile(file);
    setIsPreview(true);

    try {
      const { success, result, errors } = await getUploadUrl();
      if (
        !success ||
        !result?.id ||
        !result?.uploadURL?.startsWith("https://upload.imagedelivery.net/")
      ) {
        setError("photo", {
          message:
            errors?.[0]?.message ||
            "업로드 주소를 받지 못했습니다. 사진을 다시 선택해주세요.",
        });
        return;
      }
      setUploadUrl(result.uploadURL);
      setValue(
        "photo",
        `https://imagedelivery.net/GttJU6jN1BiqVCiEW9o5aw/${result.id}`,
      );
    } catch {
      setError("photo", {
        message: "업로드 주소 요청에 실패했습니다. 사진을 다시 선택해주세요.",
      });
    }
  };

  const onSubmit = handleSubmit(async (data: ProductFormType) => {
    if ((!product || file) && (!file || !uploadUrl.startsWith("https://upload.imagedelivery.net/"))) {
      setError("photo", {
        message: "사진을 선택하고 업로드 주소가 준비된 뒤 제출해주세요.",
      });
      return;
    }
    if (file) {
      const cloudflareForm = new FormData();
      cloudflareForm.append("file", file);
      try {
        const response = await fetch(uploadUrl, {
          method: "POST",
          body: cloudflareForm,
        });
        const uploaded = await response.json();
        if (!response.ok || !uploaded.success) {
          setError("photo", {
            message:
              uploaded.errors?.[0]?.message ||
              "사진 업로드에 실패했습니다. 사진을 다시 선택해주세요.",
          });
          return;
        }
      } catch {
        setError("photo", {
          message: "사진 업로드 요청에 실패했습니다. 사진을 다시 선택해주세요.",
        });
        return;
      }
    }

    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("price", data.price + "");
    formData.append("description", data.description);
    formData.append("photo", data.photo);
    const result = product ? await updateProduct(product.id, formData) : await UploadProduct(formData);
    if (result) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        setError(field as keyof ProductFormType, { message: messages?.[0] });
      }
    }
  });
  const onValid = async () => {
    await onSubmit();
  };

  return (
    <div>
      <form action={onValid} className="flex flex-col gap-5 p-5">
        <label
          htmlFor="photo"
          className="border-2 aspect-square flex items-center justify-center flex-col text-neutral-300 border-neutral-300 rounded-md border-dashed cursor-pointer bg-center bg-cover"
          style={{
            backgroundImage: `url(${preview})`,
          }}
        >
          {isPreview ? (
            <>
              <PhotoIcon className="w-20 hidden" />
              <div className="text-neural-400 text-sm hidden">
                사진을 추가해주세요.
              </div>
            </>
          ) : (
            <>
              <PhotoIcon className="w-20" />
              <div className="text-neural-400 text-sm">
                사진을 추가해주세요.
              </div>
            </>
          )}
        </label>
        <input
          onChange={onImageChange}
          type="file"
          id="photo"
          name="photo"
          accept="image/*"
          className="hidden"
        />
        {errors.photo?.message ? (
          <span className="text-red-500 font-medium">
            {errors.photo.message}
          </span>
        ) : null}
        <Input
          type="text"
          required
          placeholder="제목"
          {...register("title")}
          errors={[errors.title?.message ?? ""]}
        />
        <Input
          type="number"
          required
          placeholder="가격"
          {...register("price")}
          errors={[errors.price?.message ?? ""]}
        />
        <Input
          required
          placeholder="자세한 설명"
          type="text"
          {...register("description")}
          errors={[errors.description?.message ?? ""]}
        />
        <Button text={product ? "수정완료" : "작성완료"} />
      </form>
    </div>
  );
}