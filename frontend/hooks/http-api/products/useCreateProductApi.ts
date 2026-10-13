import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProductService } from "@/services/products/products-service";
import {
  CreateProductRequestType,
  ProductType,
} from "@/services/products/iproducts-service";

export const useCreateProductApi = () => {
  const queryClient = useQueryClient();

  return useMutation<ProductType, Error, CreateProductRequestType>({
    mutationFn: (payload) => createProductService(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products-list"] });
      queryClient.invalidateQueries({ queryKey: ["product-categories"] });
    },
  });
};
