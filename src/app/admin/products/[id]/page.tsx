import { notFound } from "next/navigation";
import { allProducts } from "@/lib/catalog/store";
import { getCategories } from "@/lib/catalog";
import { ProductEditor } from "@/components/admin/ProductEditor";

export const metadata = { title: "Edit product" };

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id === "new") return <ProductEditor categories={getCategories()} />;
  const product = allProducts().find((p) => p.id === decodeURIComponent(id));
  if (!product) notFound();
  return <ProductEditor key={product.id} product={product} categories={getCategories()} />;
}
