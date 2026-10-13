"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import {
  Plus,
  Trash2,
  Edit2,
  Package,
  CircleDollarSign,
  Receipt,
  Save,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { useFetchDealDetailApi } from "@/hooks/http-api/deals/useFetchDealDetailApi";
import { useDealUpdateApi } from "@/hooks/http-api/deals/useDealUpdateApi";
import { DealItemType } from "@/services/deals/ideals-service";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatAmount } from "@/utils/currency";
import { ProductSelectorCombobox } from "./product-selector-combobox";

export const DealProductsTab: React.FC = () => {
  const params: any = useParams();
  const dealId = Number(params?.id);
  const queryClient = useQueryClient();

  const { data: deal, isLoading } = useFetchDealDetailApi(dealId);
  const { mutate: updateDeal, isPending: isSaving } = useDealUpdateApi();

  const [items, setItems] = useState<DealItemType[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  // Modal form state
  const [itemProductId, setItemProductId] = useState<number | null>(null);
  const [itemName, setItemName] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [itemQuantity, setItemQuantity] = useState(1);
  const [itemUnitPrice, setItemUnitPrice] = useState(0);
  const [itemDiscount, setItemDiscount] = useState(0);
  const [itemTax, setItemTax] = useState(0);

  useEffect(() => {
    if (deal) {
      const existingItems = (deal as any).items || (deal as any).dealItems || [];
      setItems(existingItems);
    }
  }, [deal]);

  const currency = deal?.currency || "USD";

  const calculateItemAmount = (
    qty: number,
    price: number,
    disc: number,
    tax: number
  ) => {
    const subtotal = qty * price;
    const discounted = subtotal * (1 - disc / 100);
    const total = discounted * (1 + tax / 100);
    return Math.round(total * 100) / 100;
  };

  const handleOpenAdd = () => {
    setEditingIndex(null);
    setItemProductId(null);
    setItemName("");
    setItemDescription("");
    setItemQuantity(1);
    setItemUnitPrice(0);
    setItemDiscount(0);
    setItemTax(0);
    setModalOpen(true);
  };

  const handleOpenEdit = (index: number) => {
    const item = items[index];
    setEditingIndex(index);
    setItemProductId(item.productId || null);
    setItemName(item.name);
    setItemDescription(item.description || "");
    setItemQuantity(item.quantity);
    setItemUnitPrice(item.unitPrice);
    setItemDiscount(item.discountPercentage || 0);
    setItemTax(item.taxPercentage || 0);
    setModalOpen(true);
  };

  const handleSaveItemModal = () => {
    if (!itemName.trim()) {
      toast.error("Product name is required.");
      return;
    }

    const calculatedAmount = calculateItemAmount(
      itemQuantity,
      itemUnitPrice,
      itemDiscount,
      itemTax
    );

    const newItem: DealItemType = {
      productId: itemProductId || undefined,
      name: itemName.trim(),
      description: itemDescription.trim() || undefined,
      quantity: Number(itemQuantity) || 1,
      unitPrice: Number(itemUnitPrice) || 0,
      discountPercentage: Number(itemDiscount) || 0,
      taxPercentage: Number(itemTax) || 0,
      amount: calculatedAmount,
    };

    if (editingIndex !== null) {
      const updated = [...items];
      updated[editingIndex] = newItem;
      setItems(updated);
    } else {
      setItems([...items, newItem]);
    }

    setModalOpen(false);
  };

  const handleDeleteItem = (index: number) => {
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
  };

  const handleSaveAllItems = () => {
    updateDeal(
      {
        id: dealId,
        items,
      },
      {
        onSuccess: () => {
          toast.success("Products & line items updated successfully");
          queryClient.invalidateQueries({ queryKey: ["deal-detail", dealId] });
          queryClient.invalidateQueries({ queryKey: ["deals-list"] });
          queryClient.invalidateQueries({ queryKey: ["kanban-stage-deals"] });
        },
      }
    );
  };

  // Calculations
  const subtotal = items.reduce(
    (acc, it) => acc + (Number(it.quantity) || 1) * (Number(it.unitPrice) || 0),
    0
  );
  const totalAmount = items.reduce(
    (acc, it) =>
      acc +
      calculateItemAmount(
        it.quantity,
        it.unitPrice,
        it.discountPercentage || 0,
        it.taxPercentage || 0
      ),
    0
  );

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-charcoal-100">
        <div>
          <h3 className="text-sm font-semibold text-spruce-950 flex items-center gap-1.5">
            <Package className="size-4 text-spruce-700" />
            Line Items & Products ({items.length})
          </h3>
          <p className="text-xs text-spruce-mist mt-0.5">
            Itemize proposed products, licensing, and services with automatic revenue rollups.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleOpenAdd}
            className="h-7 text-xs px-2.5 rounded-[2px] border-charcoal-200 hover:border-spruce-700 font-medium"
          >
            <Plus className="size-3 mr-1 text-spruce-700" />
            Add Product
          </Button>

          <Button
            size="sm"
            onClick={handleSaveAllItems}
            disabled={isSaving}
            className="h-7 text-xs px-3 rounded-[2px] bg-spruce-900 text-pure-white hover:bg-spruce-800 font-medium"
          >
            <Save className="size-3 mr-1" />
            {isSaving ? "Saving..." : "Save Line Items"}
          </Button>
        </div>
      </div>

      {/* Items Table */}
      {items.length === 0 ? (
        <div className="py-12 border border-dashed border-charcoal-200 rounded-[4px] text-center bg-cream-warm/30">
          <Package className="size-8 text-spruce-300 mx-auto mb-2" />
          <h4 className="text-xs font-semibold text-spruce-900 mb-1">
            No products or line items added
          </h4>
          <p className="text-[11px] text-spruce-mist max-w-sm mx-auto mb-3">
            Add proposal items to compute accurate deal valuation, discounts, and weighted pipeline forecasting.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={handleOpenAdd}
            className="h-7 text-xs rounded-[2px] border-charcoal-200"
          >
            <Plus className="size-3 mr-1" />
            Add First Product
          </Button>
        </div>
      ) : (
        <div className="border border-charcoal-100 rounded-[4px] overflow-hidden bg-pure-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-charcoal-mist border-b border-charcoal-100 text-[11px] font-semibold text-spruce-mist uppercase tracking-wider">
                <th className="py-2.5 px-3">Item / Service</th>
                <th className="py-2.5 px-3 text-right">Quantity</th>
                <th className="py-2.5 px-3 text-right">Unit Price</th>
                <th className="py-2.5 px-3 text-right">Discount</th>
                <th className="py-2.5 px-3 text-right">Tax</th>
                <th className="py-2.5 px-3 text-right">Total</th>
                <th className="py-2.5 px-3 text-right w-16">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-100">
              {items.map((it, idx) => {
                const itemTot = calculateItemAmount(
                  it.quantity,
                  it.unitPrice,
                  it.discountPercentage || 0,
                  it.taxPercentage || 0
                );
                return (
                  <tr key={idx} className="hover:bg-charcoal-mist/40 transition-colors">
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-spruce-950">{it.name}</span>
                        {it.productId && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold bg-spruce-100/80 text-spruce-800 px-1.5 py-0.2 rounded border border-spruce-200/50">
                            <Package className="size-2.5" />
                            Catalog
                          </span>
                        )}
                      </div>
                      {it.description && (
                        <div className="text-[10px] text-spruce-mist line-clamp-1 mt-0.5">
                          {it.description}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-spruce-900">
                      {it.quantity}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-spruce-900">
                      {formatAmount(it.unitPrice, currency)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-spruce-600">
                      {it.discountPercentage ? `${it.discountPercentage}%` : "0%"}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-spruce-600">
                      {it.taxPercentage ? `${it.taxPercentage}%` : "0%"}
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold font-mono text-spruce-950">
                      {formatAmount(itemTot, currency)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(idx)}
                          className="p-1 text-spruce-500 hover:text-spruce-900 hover:bg-charcoal-mist rounded transition-colors"
                          title="Edit Item"
                        >
                          <Edit2 className="size-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(idx)}
                          className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-colors"
                          title="Delete Item"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {/* Financial Summary Footer */}
            <tfoot>
              <tr className="border-t border-charcoal-200 bg-charcoal-mist/60 text-xs">
                <td colSpan={5} className="py-2 px-3 font-medium text-spruce-600 text-right">
                  Subtotal:
                </td>
                <td className="py-2 px-3 text-right font-mono font-medium text-spruce-900">
                  {formatAmount(subtotal, currency)}
                </td>
                <td />
              </tr>
              <tr className="border-t border-charcoal-100 bg-charcoal-mist text-xs">
                <td colSpan={5} className="py-2.5 px-3 font-semibold text-spruce-950 text-right">
                  Grand Total (Deal Amount):
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-sm text-emerald-700">
                  {formatAmount(totalAmount, currency)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {/* Add / Edit Item Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md bg-pure-white border border-charcoal-100 rounded-[4px] p-6 shadow-xl text-xs">
          <DialogHeader className="pb-3 border-b border-charcoal-100">
            <DialogTitle className="text-sm font-semibold text-spruce-950">
              {editingIndex !== null ? "Edit Line Item" : "Add Line Item / Product"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3 py-3">
            {/* Catalog Selector */}
            <div>
              <label className="block font-medium text-spruce-900 mb-1 flex items-center justify-between">
                <span>Select from Product Catalog</span>
                <span className="text-[10px] text-spruce-400 font-normal">Auto-fills price & tax</span>
              </label>
              <ProductSelectorCombobox
                selectedProductId={itemProductId}
                onSelectProduct={(prod) => {
                  setItemProductId(prod.id);
                  setItemName(prod.name);
                  if (prod.description) setItemDescription(prod.description);
                  setItemUnitPrice(prod.unitPrice);
                  if (prod.taxRate !== undefined) setItemTax(prod.taxRate);
                }}
              />
            </div>

            <div>
              <label className="block font-medium text-spruce-900 mb-1">
                Item / Product Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g. Enterprise Software License"
                className="w-full h-8 rounded-[3px] border border-charcoal-200 px-2.5 text-xs text-spruce-950 focus:border-spruce-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-medium text-spruce-900 mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
                placeholder="Optional service or scope notes..."
                className="w-full rounded-[3px] border border-charcoal-200 p-2 text-xs text-spruce-950 focus:border-spruce-700 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-spruce-900 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  value={itemQuantity}
                  onChange={(e) => setItemQuantity(Number(e.target.value))}
                  className="w-full h-8 rounded-[3px] border border-charcoal-200 px-2.5 text-xs text-spruce-950 focus:border-spruce-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-spruce-900 mb-1">
                  Unit Price ({currency})
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={itemUnitPrice}
                  onChange={(e) => setItemUnitPrice(Number(e.target.value))}
                  className="w-full h-8 rounded-[3px] border border-charcoal-200 px-2.5 text-xs text-spruce-950 focus:border-spruce-700 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-spruce-900 mb-1">
                  Discount (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={itemDiscount}
                  onChange={(e) => setItemDiscount(Number(e.target.value))}
                  className="w-full h-8 rounded-[3px] border border-charcoal-200 px-2.5 text-xs text-spruce-950 focus:border-spruce-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-spruce-900 mb-1">
                  Tax (%)
                </label>
                <input
                  type="number"
                  min="0"
                  value={itemTax}
                  onChange={(e) => setItemTax(Number(e.target.value))}
                  className="w-full h-8 rounded-[3px] border border-charcoal-200 px-2.5 text-xs text-spruce-950 focus:border-spruce-700 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-charcoal-100 flex items-center justify-between">
              <span className="text-spruce-600 font-medium">Line Total:</span>
              <span className="font-semibold font-mono text-sm text-spruce-950">
                {formatAmount(
                  calculateItemAmount(
                    itemQuantity,
                    itemUnitPrice,
                    itemDiscount,
                    itemTax
                  ),
                  currency
                )}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-charcoal-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
              className="rounded-[3px] text-xs border-charcoal-200"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSaveItemModal}
              className="rounded-[3px] text-xs bg-spruce-900 hover:bg-spruce-800 text-pure-white"
            >
              {editingIndex !== null ? "Update Item" : "Add Item"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DealProductsTab;
