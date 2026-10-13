import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteProductService } from "@/services/products/products-service";

export const useDeleteProductApi = () => {
  const queryClient = useQueryClient();

  return useMutation<{ success: boolean; message: string }, Error, number>({
    mutationFn: (id: number) => deleteProductService(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products-list"] });
      queryClient.invalidateQueries({ queryKey: ["product-categories"] });
    },
  });
};
