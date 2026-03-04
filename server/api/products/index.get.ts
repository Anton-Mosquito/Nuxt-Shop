import { productQuerySchema, type ProductsQueryInput } from "~~/shared/schemas";
import { listProducts } from "~~/server/services";
import { useRequestURL, useResponseHeader } from "nuxt/app";

export default defineEventHandler(
  async (event): Promise<ProductsQueryResponse> => {
    useResponseHeader("Cache-Control").value =
      "public, max-age=60, s-maxage=60";
    useResponseHeader("Vary").value = "Accept-Encoding";

    if (import.meta.dev) {
      const requestURL = useRequestURL();
      useResponseHeader("X-Request-Origin").value = requestURL.origin;
    }

    const query: ProductsQueryInput = await getValidatedQuery(
      event,
      productQuerySchema.parse,
    );
    const { products, total } = await listProducts(query);

    return {
      products,
      total,
      limit: query.limit,
      offset: query.offset,
    };
  },
);
