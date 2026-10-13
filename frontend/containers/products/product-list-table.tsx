"use client";

import React from "react";
import {
  Package,
  Edit2,
  Trash2,
  Tag,
  CheckCircle2,
  XCircle,
  MoreHorizontal,
} from "lucide-react";
import { formatAmount } from "@/utils/currency";
import { ProductType } from "@/services/products/iproducts-service";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { useDeleteProductApi } from "@/hooks/http-api/products/useDeleteProductApi";
import { useUpdateProductApi } from "@/hooks/http-api/products/useUpdateProductApi";
import { toast } from "sonner";

interface ProductListTableProps {
  products: ProductType[];
  isLoading?: boolean;
  onEdit: (product: ProductType) => void;
  onRefresh?: () => void;
}

export const ProductListTable: React.FC<ProductListTableProps> = ({
  products,
  isLoading,
  onEdit,
  onRefresh,
}) => {
  const { mutate: deleteProduct } = useDeleteProductApi();
  const { mutate: updateProduct } = useUpdateProductApi();

  const handleToggleActive = (product: ProductType) => {
    const nextState = !product.isActive;
    updateProduct(
      { id: product.id, isActive: nextState },
      {
        onSuccess: () => {
          toast.success(
            `Product "${product.name}" marked as ${nextState ? "Active" : "Inactive"}`
          );
          onRefresh?.();
        },
      }
    );
  };

  const handleDelete = (product: ProductType) => {
    if (confirm(`Are you sure you want to delete product "${product.name}"?`)) {
      deleteProduct(product.id, {
        onSuccess: () => {
          toast.success(`Product "${product.name}" deleted.`);
          onRefresh?.();
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message || "Failed to delete product.");
        },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-16 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-12 text-center">
        <div className="size-10 rounded-full bg-charcoal-mist border border-charcoal-200 flex items-center justify-center mx-auto mb-3 text-spruce-600">
          <Package className="size-5" />
        </div>
        <h3 className="text-sm font-semibold text-spruce-900 mb-1">
          No Products Found
        </h3>
        <p className="text-xs text-spruce-mist max-w-sm mx-auto mb-4">
          There are no products matching your search criteria. Add products to build your pricing and quoting catalog.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-pure-white border border-charcoal-100 rounded-[2px] overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-charcoal-mist border-b border-charcoal-100 text-[11px] font-semibold text-spruce-mist uppercase tracking-wider">
              <th className="py-2.5 px-3">Product & SKU</th>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3">Unit Price</th>
              <th className="py-2.5 px-3">Tax Rate</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Created</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal-100">
            {products.map((product) => (
              <tr
                key={product.id}
                className="hover:bg-charcoal-mist/40 transition-colors group"
              >
                {/* Product Name & SKU */}
                <td className="py-3 px-3">
                  <div className="flex flex-col">
                    <span className="font-semibold text-spruce-950 text-xs line-clamp-1">
                      {product.name}
                    </span>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[11px]">
                      <span className="font-mono text-spruce-600 bg-charcoal-100/70 px-1 rounded text-[10px] font-medium border border-charcoal-200/50">
                        {product.sku}
                      </span>
                      {product.description && (
                        <span className="text-spruce-mist text-[11px] line-clamp-1 max-w-[240px]">
                          • {product.description}
                        </span>
                      )}
                    </div>
                  </div>
                </td>

                {/* Category */}
                <td className="py-3 px-3">
                  {product.category ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] text-[10px] font-semibold bg-spruce-50 text-spruce-700 border border-spruce-200/60">
                      <Tag className="size-2.5" />
                      {product.category}
                    </span>
                  ) : (
                    <span className="text-spruce-mist text-[11px]">--</span>
                  )}
                </td>

                {/* Unit Price */}
                <td className="py-3 px-3 font-semibold text-spruce-900">
                  {formatAmount(product.unitPrice, product.currency || "USD")}
                </td>

                {/* Tax Rate */}
                <td className="py-3 px-3 text-spruce-800">
                  {product.taxRate ? `${product.taxRate}%` : "0%"}
                </td>

                {/* Status */}
                <td className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(product)}
                    className="cursor-pointer group/status focus:outline-none"
                    title="Click to toggle active status"
                  >
                    {product.isActive ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 group-hover/status:bg-emerald-100 transition-colors">
                        <CheckCircle2 className="size-2.5 stroke-[2.5]" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] text-[10px] font-semibold bg-charcoal-mist text-spruce-500 border border-charcoal-200 group-hover/status:bg-charcoal-200/50 transition-colors">
                        <XCircle className="size-2.5 stroke-[2.5]" />
                        Inactive
                      </span>
                    )}
                  </button>
                </td>

                {/* Created Date */}
                <td className="py-3 px-3 text-spruce-mist text-[11px]">
                  {new Date(product.createdAt).toLocaleDateString()}
                </td>

                {/* Actions */}
                <td className="py-3 px-3 text-right">
                  <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(product)}
                      className="h-7 w-7 p-0 rounded-[2px] text-spruce-600 hover:text-spruce-900"
                      title="Edit Product"
                    >
                      <Edit2 className="size-3.5" />
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 rounded-[2px] text-spruce-600 hover:text-spruce-900"
                        >
                          <MoreHorizontal className="size-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="bg-pure-white border-charcoal-100 rounded-[2px] text-xs shadow-md"
                      >
                        <DropdownMenuItem
                          onClick={() => onEdit(product)}
                          className="cursor-pointer"
                        >
                          <Edit2 className="size-3.5 mr-2" />
                          Edit Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleToggleActive(product)}
                          className="cursor-pointer"
                        >
                          {product.isActive ? (
                            <>
                              <XCircle className="size-3.5 mr-2" />
                              Deactivate Product
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="size-3.5 mr-2" />
                              Activate Product
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(product)}
                          className="text-rose-600 focus:text-rose-700 focus:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="size-3.5 mr-2" />
                          Delete Product
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
