import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import CollectionPage from "@/app/components/CollectionPage";

export const revalidate = 60;

export default async function Collection() {
  const products = await prisma.product.findMany({
    select: {
      id: true,
      name: true,
      category: true,
      price: true,
      image: true,
    },
  });

  return (
    <main style={{ paddingTop: 60 }}>
      <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
        <CollectionPage products={products} />
      </Suspense>
    </main>
  );
}