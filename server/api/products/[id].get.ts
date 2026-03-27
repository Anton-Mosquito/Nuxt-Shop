import {
  productIdParamsSchema,
  type ProductIdParamsInput,
} from "~~/shared/schemas";
import { getProductById } from "~~/server/services";
import { useResponseHeader } from "nuxt/app";

export default defineEventHandler(
  async (event): Promise<GetProductResponse> => {
    useResponseHeader("Cache-Control").value =
      "public, max-age=60, s-maxage=60";
    useResponseHeader("Vary").value = "Accept-Encoding";
    const { id }: ProductIdParamsInput = await getValidatedRouterParams(
      event,
      productIdParamsSchema.parse,
    );

    return await getProductById(id);
  },
);
