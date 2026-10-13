"use client";

import React, { useState } from "react";
import { Package, Plus, Search, Filter, RefreshCw } from "lucide-react";

import { Container } from "@/components/common/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductType } from "@/services/products/iproducts-service";
import { useProductsListApi } from "@/hooks/http-api/products/useProductsListApi";
import { useProductCategoriesApi } from "@/hooks/http-api/products/useProductCategoriesApi";
import { ProductListTable } from "./product-list-table";
import { ProductModal } from "./product-modal";

export const ProductsContainer: React.FC = () => {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductType | null>(null);

  const queryParams = {
    search: search.trim() || undefined,
    category: categoryFilter !== "ALL" ? categoryFilter : undefined,
    isActive:
      statusFilter === "ACTIVE"
        ? true
        : statusFilter === "INACTIVE"
        ? false
        : undefined,
  };

  const {
    data: productsResponse,
    isLoading,
    isFetching,
    refetch,
  } = useProductsListApi(queryParams);

  const { data: categories = [] } = useProductCategoriesApi();

  const products = productsResponse?.data || [];
  const total = productsResponse?.total || 0;

  const handleOpenCreate = () => {
    setSelectedProduct(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (product: ProductType) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  return (
    <Container className="p-0">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-spruce-950 font-outfit">
              Products Catalog
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-spruce-100/70 text-spruce-800 border border-spruce-200/50">
              {total} {total === 1 ? "Item" : "Items"}
            </span>
          </div>
          <p className="text-xs text-spruce-mist mt-0.5">
            Manage your product line items, service catalog, SKUs, and default quoting rates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="h-8 rounded-[4px] border-charcoal-200 text-spruce-700 hover:bg-charcoal-mist text-xs gap-1.5"
          >
            <RefreshCw
              className={`size-3.5 ${isFetching ? "animate-spin text-spruce-900" : ""}`}
            />
            Refresh
          </Button>

          <Button
            size="sm"
            onClick={handleOpenCreate}
            className="h-8 rounded-[4px] bg-spruce-900 text-pure-white hover:bg-spruce-950 text-xs gap-1.5 shadow-xs"
          >
            <Plus className="size-3.5" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-3 mb-5 flex flex-col md:flex-row items-center gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-spruce-400 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name, SKU..."
            className="h-8 pl-8 text-xs rounded-[2px] border-charcoal-100 focus-visible:ring-1 focus-visible:ring-spruce-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto md:ml-auto">
          {/* Category Filter */}
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="h-8 text-xs rounded-[2px] border-charcoal-100 w-40 bg-pure-white">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent className="bg-pure-white border-charcoal-200 rounded-[2px] text-xs">
              <SelectItem value="ALL">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status Filter */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-8 text-xs rounded-[2px] border-charcoal-100 w-36 bg-pure-white">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent className="bg-pure-white border-charcoal-200 rounded-[2px] text-xs">
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="ACTIVE">Active Only</SelectItem>
              <SelectItem value="INACTIVE">Inactive Only</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Product List Table */}
      <ProductListTable
        products={products}
        isLoading={isLoading}
        onEdit={handleOpenEdit}
        onRefresh={() => refetch()}
      />

      {/* Add / Edit Modal */}
      <ProductModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        product={selectedProduct}
        onSuccess={() => refetch()}
      />
    </Container>
  );
};
