import { API_ENDPOINTS } from "~/constants";

type SearchParams = Record<
  string,
  string | number | boolean | (string | number)[] | null | undefined
>;

export const useProductsOrFetch = async ({
  query,
  skipCache = false,
}: {
  query: MaybeRefOrGetter<SearchParams>;
  skipCache?: boolean;
}) => {
  const key = "get-products";
  const finalKey = skipCache ? `${key}-${Date.now()}` : key;

  const { data, pending, error, refresh } =
    await useLazyFetch<ProductsQueryResponse>(API_ENDPOINTS.PRODUCTS, {
      key: finalKey,
      query,
      dedupe: "defer",
      getCachedData(key) {
        if (skipCache) return undefined;

        const cached = useNuxtData(key).data.value;
        if (!cached) return undefined;

        const CACHE_TTL = 5 * 60 * 1000;
        if (cached._cachedAt && Date.now() - cached._cachedAt > CACHE_TTL) {
          return undefined;
        }

        return cached;
      },
      transform: (data) => ({
        ...data,
        _cachedAt: Date.now(),
      }),
    });

  return {
    products: computed(() => data.value?.products ?? []),
    productsCount: computed(() => data.value?.total ?? 0),
    hasProducts: computed(() => (data.value?.products.length ?? 0) > 0),
    pending,
    error,
    refresh,
  };
};

export const useCategoriesOrFetch = async () => {
  const key = "categories-list";

  const { data, pending, error, refresh } =
    await useLazyFetch<GetCategoriesResponse>(API_ENDPOINTS.CATEGORIES, {
      key,
      dedupe: "defer",
      getCachedData(key) {
        const cached = useNuxtData(key).data.value;
        if (!cached) return undefined;

        const CACHE_TTL = 60_000;
        if (cached._cachedAt && Date.now() - cached._cachedAt > CACHE_TTL) {
          return undefined;
        }

        return cached;
      },
      transform: (data) => ({
        ...data,
        _cachedAt: Date.now(),
      }),
    });

  return {
    categories: computed(() => data.value?.categories ?? []),
    hasCategories: computed(() => (data.value?.categories.length ?? 0) > 0),
    pending,
    error,
    refresh,
  };
};

export const useClearCache = () => {
  const clearProductsCache = () => {
    clearNuxtData("get-products");
  };

  const clearCategoriesCache = () => {
    clearNuxtData("categories-list");
  };

  const clearAllCache = () => {
    clearNuxtData();
  };

  return {
    clearProductsCache,
    clearCategoriesCache,
    clearAllCache,
  };
};
