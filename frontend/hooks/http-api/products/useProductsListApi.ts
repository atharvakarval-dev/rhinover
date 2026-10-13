import { useQuery } from "@tanstack/react-query";
import { fetchProductsListService } from "@/services/products/products-service";
import {
  ProductsListRequestType,
  ProductsListResponseType,
} from "@/services/products/iproducts-service";

export const useProductsListApi = (parameters?: ProductsListRequestType) => {
  return useQuery<ProductsListResponseType, Error>({
    queryKey: ["products-list", parameters],
    queryFn: () => fetchProductsListService(parameters),
  });
};
