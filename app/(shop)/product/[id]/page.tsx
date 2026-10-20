import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProductPage from "@/app/components/ProductPage";

export default async function ProductPageRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [product, allProducts] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
    }),
    prisma.product.findMany({
      select: {
        id: true,
        name: true,
        price: true,
        category: true,
        image: true,
      },
    }),
  ]);

  if (!product) notFound();

  const recommended = allProducts
    .filter((p) => p.id !== id)
    .slice(0, 3);

  return <ProductPage product={product} recommended={recommended} />;
}