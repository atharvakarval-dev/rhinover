"use client";

import React, { useState, useEffect } from "react";
import { Package, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductType } from "@/services/products/iproducts-service";
import { useCreateProductApi } from "@/hooks/http-api/products/useCreateProductApi";
import { useUpdateProductApi } from "@/hooks/http-api/products/useUpdateProductApi";
import { useProductCategoriesApi } from "@/hooks/http-api/products/useProductCategoriesApi";

interface ProductModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: ProductType | null;
  onSuccess?: () => void;
}

const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "INR"];

export const ProductModal: React.FC<ProductModalProps> = ({
  open,
  onOpenChange,
  product,
  onSuccess,
}) => {
  const isEditing = Boolean(product);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");
  const [unitPrice, setUnitPrice] = useState<number | string>(0);
  const [currency, setCurrency] = useState("USD");
  const [isActive, setIsActive] = useState(true);
  const [category, setCategory] = useState("");
  const [taxRate, setTaxRate] = useState<number | string>(0);

  const { data: existingCategories = [] } = useProductCategoriesApi();
  const { mutate: createProduct, isPending: isCreating } = useCreateProductApi();
  const { mutate: updateProduct, isPending: isUpdating } = useUpdateProductApi();

  const isSaving = isCreating || isUpdating;

  useEffect(() => {
    if (product) {
      setName(product.name || "");
      setSku(product.sku || "");
      setDescription(product.description || "");
      setUnitPrice(product.unitPrice ?? 0);
      setCurrency(product.currency || "USD");
      setIsActive(product.isActive !== false);
      setCategory(product.category || "");
      setTaxRate(product.taxRate ?? 0);
    } else {
      setName("");
      setSku("");
      setDescription("");
      setUnitPrice(0);
      setCurrency("USD");
      setIsActive(true);
      setCategory("");
      setTaxRate(0);
    }
  }, [product, open]);

  const handleGenerateSku = () => {
    if (!name.trim()) {
      toast.error("Please enter a product name first to generate a SKU");
      return;
    }
    const clean = name
      .trim()
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 4)
      .toUpperCase();
    const random = Math.floor(100 + Math.random() * 900);
    setSku(`PRD-${clean || "ITEM"}-${random}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (!sku.trim()) {
      toast.error("SKU is required");
      return;
    }

    const payload = {
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      description: description.trim() || undefined,
      unitPrice: Number(unitPrice) || 0,
      currency,
      isActive,
      category: category.trim() || undefined,
      taxRate: Number(taxRate) || 0,
    };

    if (isEditing && product) {
      updateProduct(
        { id: product.id, ...payload },
        {
          onSuccess: () => {
            toast.success(`Product "${payload.name}" updated successfully`);
            onOpenChange(false);
            onSuccess?.();
          },
          onError: (err: any) => {
            toast.error(err?.response?.data?.message || err?.message || "Failed to update product");
          },
        }
      );
    } else {
      createProduct(payload, {
        onSuccess: () => {
          toast.success(`Product "${payload.name}" created successfully`);
          onOpenChange(false);
          onSuccess?.();
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message || err?.message || "Failed to create product");
        },
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl bg-pure-white border border-charcoal-200/90 p-6 rounded-[8px] shadow-xl">
        <DialogHeader>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="size-8 rounded-[6px] bg-spruce-900/5 border border-spruce-900/10 flex items-center justify-center text-spruce-900">
              <Package className="size-4.5" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold text-spruce-950">
                {isEditing ? "Edit Product" : "Add New Product"}
              </DialogTitle>
              <p className="text-xs text-spruce-500">
                {isEditing
                  ? "Update product details, pricing, and catalog configuration."
                  : "Add a product or service to your quote and line-item catalog."}
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Product Name */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-spruce-900 mb-1">
                Product Name <span className="text-rose-500">*</span>
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Enterprise CRM Subscription, Consulting Services"
                required
                className="h-9 text-xs rounded-[4px] border-charcoal-200 focus-visible:ring-1 focus-visible:ring-spruce-500"
              />
            </div>

            {/* SKU */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-spruce-900">
                  SKU / Code <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleGenerateSku}
                  className="text-[10px] font-medium text-spruce-600 hover:text-spruce-950 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Sparkles className="size-2.5" />
                  Generate
                </button>
              </div>
              <Input
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. PRD-CRM-001"
                required
                className="h-9 text-xs font-mono uppercase rounded-[4px] border-charcoal-200 focus-visible:ring-1 focus-visible:ring-spruce-500"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-spruce-900 mb-1">
                Category
              </label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Software, Support, Hardware"
                list="product-categories"
                className="h-9 text-xs rounded-[4px] border-charcoal-200 focus-visible:ring-1 focus-visible:ring-spruce-500"
              />
              <datalist id="product-categories">
                {existingCategories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            {/* Unit Price */}
            <div>
              <label className="block text-xs font-semibold text-spruce-900 mb-1">
                Unit Price <span className="text-rose-500">*</span>
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                required
                className="h-9 text-xs rounded-[4px] border-charcoal-200 focus-visible:ring-1 focus-visible:ring-spruce-500"
              />
            </div>

            {/* Currency */}
            <div>
              <label className="block text-xs font-semibold text-spruce-900 mb-1">
                Currency
              </label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="h-9 text-xs rounded-[4px] border-charcoal-200 focus:ring-1 focus:ring-spruce-500">
                  <SelectValue placeholder="Select Currency" />
                </SelectTrigger>
                <SelectContent className="bg-pure-white border-charcoal-200 rounded-[4px] text-xs">
                  {CURRENCIES.map((curr) => (
                    <SelectItem key={curr} value={curr}>
                      {curr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Tax Rate */}
            <div>
              <label className="block text-xs font-semibold text-spruce-900 mb-1">
                Default Tax Rate (%)
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                placeholder="0.00"
                className="h-9 text-xs rounded-[4px] border-charcoal-200 focus-visible:ring-1 focus-visible:ring-spruce-500"
              />
            </div>

            {/* Active Status */}
            <div className="flex flex-col justify-end">
              <div className="h-9 flex items-center justify-between px-3 rounded-[4px] border border-charcoal-200/80 bg-charcoal-mist/30">
                <span className="text-xs font-medium text-spruce-900">
                  Active in Catalog
                </span>
                <Switch
                  checked={isActive}
                  onCheckedChange={setIsActive}
                />
              </div>
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-spruce-900 mb-1">
                Description / Scope
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description of product specifications, deliverables, or billing frequency..."
                rows={3}
                className="text-xs rounded-[4px] border-charcoal-200 focus-visible:ring-1 focus-visible:ring-spruce-500 resize-none"
              />
            </div>
          </div>

          <DialogFooter className="pt-2 flex items-center justify-end gap-2 border-t border-charcoal-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="rounded-[4px] text-xs h-8.5 border-charcoal-200 text-spruce-700 hover:bg-charcoal-mist"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="rounded-[4px] text-xs h-8.5 bg-spruce-900 text-pure-white hover:bg-spruce-950 shadow-xs"
            >
              {isSaving ? (
                <>
                  <Loader2 className="size-3 animate-spin mr-1.5" />
                  Saving…
                </>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Product"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
