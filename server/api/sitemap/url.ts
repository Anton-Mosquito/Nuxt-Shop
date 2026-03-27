import type { SitemapUrlInput } from "@nuxtjs/sitemap";
import { useRequestFetch, useRequestURL } from "nuxt/app";
import type { GetProductsResponse } from "~~/shared/types/api/responses";

export default defineSitemapEventHandler(async (_event) => {
  const requestFetch = useRequestFetch();
  const requestURL = useRequestURL();

  const products = await requestFetch<GetProductsResponse>("/api/products", {
    query: { limit: 1000, offset: 0 },
  });

  return products.products.map((product) => ({
    loc: new URL(`/catalog/${product.id}`, requestURL.origin).toString(),
    lastmod: new Date().toISOString(),
    changefreq: "daily",
    priority: 0.5,
  })) satisfies SitemapUrlInput[];
});
