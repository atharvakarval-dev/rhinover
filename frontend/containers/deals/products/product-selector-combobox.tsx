"use client";

import React, { useState } from "react";
import {
  Package,
  Search,
  Check,
  ChevronsUpDown,
  Tag,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { ProductType } from "@/services/products/iproducts-service";
import { useProductsListApi } from "@/hooks/http-api/products/useProductsListApi";
import { formatAmount } from "@/utils/currency";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProductSelectorComboboxProps {
  selectedProductId?: number | null;
  onSelectProduct: (product: ProductType) => void;
  className?: string;
}

export const ProductSelectorCombobox: React.FC<ProductSelectorComboboxProps> = ({
  selectedProductId,
  onSelectProduct,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const { data: productsData, isLoading } = useProductsListApi({
    search: search.trim() || undefined,
    isActive: true,
    take: 30,
  });

  const products = productsData?.data || [];
  const selectedProduct = products.find((p) => p.id === selectedProductId);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full h-8.5 justify-between rounded-[3px] border-charcoal-200 text-xs font-normal bg-pure-white hover:bg-charcoal-mist/40 px-2.5",
            className
          )}
        >
          <div className="flex items-center gap-2 truncate">
            <Package className="size-3.5 text-spruce-500 shrink-0" />
            {selectedProduct ? (
              <span className="font-medium text-spruce-950 truncate">
                {selectedProduct.name}{" "}
                <span className="font-mono text-spruce-500 text-[10px]">
                  ({selectedProduct.sku})
                </span>
              </span>
            ) : (
              <span className="text-spruce-mist">
                Select from Product Catalog…
              </span>
            )}
          </div>
          <ChevronsUpDown className="ml-1 size-3 shrink-0 text-spruce-400 opacity-70" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-80 sm:w-96 p-2 bg-pure-white border border-charcoal-200 rounded-[4px] shadow-lg text-xs"
      >
        {/* Search Input */}
        <div className="relative mb-2">
          <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-spruce-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU..."
            className="w-full h-8 pl-8 pr-2 text-xs rounded-[3px] border border-charcoal-200 focus:outline-none focus:border-spruce-700 bg-charcoal-mist/20"
            autoFocus
          />
        </div>

        {/* Product Items List */}
        <div className="max-h-56 overflow-y-auto space-y-1 py-0.5">
          {isLoading ? (
            <div className="py-4 text-center text-spruce-400 text-xs">
              Loading catalog products…
            </div>
          ) : products.length === 0 ? (
            <div className="py-4 text-center">
              <p className="text-spruce-mist text-xs mb-1">
                No catalog products found
              </p>
              <Link
                href="/products"
                className="text-[11px] text-spruce-700 hover:text-spruce-950 font-medium underline inline-flex items-center gap-1"
                onClick={() => setOpen(false)}
              >
                <Plus className="size-2.5" />
                Add products in Catalog
              </Link>
            </div>
          ) : (
            products.map((product) => {
              const isSelected = product.id === selectedProductId;
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    onSelectProduct(product);
                    setOpen(false);
                  }}
                  className={cn(
                    "w-full text-left p-2 rounded-[3px] transition-colors flex items-center justify-between cursor-pointer",
                    isSelected
                      ? "bg-spruce-50 border border-spruce-200 text-spruce-950 font-medium"
                      : "hover:bg-charcoal-mist/60 text-spruce-800"
                  )}
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold truncate text-xs">
                        {product.name}
                      </span>
                      <span className="font-mono text-[9px] bg-charcoal-100 px-1 py-0.2 rounded text-spruce-600 border border-charcoal-200/50">
                        {product.sku}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mt-0.5 text-[10px] text-spruce-mist">
                      {product.category && (
                        <span className="flex items-center gap-0.5">
                          <Tag className="size-2.5" />
                          {product.category}
                        </span>
                      )}
                      <span>
                        Rate: {formatAmount(product.unitPrice, product.currency || "USD")}
                      </span>
                      {product.taxRate ? (
                        <span>• Tax: {product.taxRate}%</span>
                      ) : null}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center">
                    {isSelected ? (
                      <Check className="size-3.5 text-spruce-900 stroke-[3]" />
                    ) : (
                      <span className="text-[10px] font-medium text-spruce-700 font-mono">
                        {formatAmount(product.unitPrice, product.currency || "USD")}
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="pt-2 mt-1 border-t border-charcoal-100 flex items-center justify-between text-[11px] text-spruce-500">
          <span>Catalog pricing</span>
          <Link
            href="/products"
            onClick={() => setOpen(false)}
            className="text-spruce-700 hover:text-spruce-950 font-medium underline"
          >
            Manage Catalog →
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
};
