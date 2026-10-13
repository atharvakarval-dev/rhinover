import { useQuery } from "@tanstack/react-query";
import { fetchProductCategoriesService } from "@/services/products/products-service";

export const useProductCategoriesApi = () => {
  return useQuery<string[], Error>({
    queryKey: ["product-categories"],
    queryFn: () => fetchProductCategoriesService(),
  });
};
