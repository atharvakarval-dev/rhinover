import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";
import {
  CreateProductRequestType,
  ProductType,
  ProductsListRequestType,
  ProductsListResponseType,
  UpdateProductRequestType,
} from "./iproducts-service";

export const fetchProductsListService = async (
  params?: ProductsListRequestType
): Promise<ProductsListResponseType> =>
  handleRequest("get", apiEndpoints.products, params);

export const fetchProductDetailService = async (
  id: number | string
): Promise<ProductType> =>
  handleRequest("get", `${apiEndpoints.products}/${id}`);

export const createProductService = async (
  payload: CreateProductRequestType
): Promise<ProductType> =>
  handleRequest("post", apiEndpoints.products, payload);

export const updateProductService = async ({
  id,
  ...payload
}: UpdateProductRequestType): Promise<ProductType> =>
  handleRequest("patch", `${apiEndpoints.products}/${id}`, payload);

export const deleteProductService = async (
  id: number
): Promise<{ success: boolean; message: string }> =>
  handleRequest("delete", `${apiEndpoints.products}/${id}`);

export const fetchProductCategoriesService = async (): Promise<string[]> =>
  handleRequest("get", `${apiEndpoints.products}/categories`);
