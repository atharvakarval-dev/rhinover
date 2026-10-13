import { Suspense } from "react";
import { Metadata } from "next";
import { ProductsContainer } from "@/containers/products/products";
import { Spinner } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "Products Catalog | Rhinover CRM",
  description: "Manage products, services, SKUs, and pricing catalog for quoting and deals.",
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full h-96 flex items-center justify-center">
          <Spinner />
        </div>
      }
    >
      <ProductsContainer />
    </Suspense>
  );
}
