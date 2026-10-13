import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProductService } from "@/services/products/products-service";
import {
  ProductType,
  UpdateProductRequestType,
} from "@/services/products/iproducts-service";

export const useUpdateProductApi = () => {
  const queryClient = useQueryClient();

  return useMutation<ProductType, Error, UpdateProductRequestType>({
    mutationFn: (payload) => updateProductService(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products-list"] });
      queryClient.invalidateQueries({ queryKey: ["product-categories"] });
    },
  });
};
