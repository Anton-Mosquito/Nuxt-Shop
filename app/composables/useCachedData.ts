import { API_ENDPOINTS } from "~/constants";

type SearchParams = Record<string, string | number | undefined>;

export const useProductsOrFetch = async ({
  query,
  skipCache = false,
}: {
  query: MaybeRefOrGetter<SearchParams>;
  skipCache?: boolean;
}) => {
  const key = "get-products";
  const isLoading = ref(false);
  const errorResponse = ref<Error | undefined>(undefined);
  const { data } = useNuxtData<ProductsQueryResponse & { _cachedAt?: number }>(
    key,
  );

  const isCacheValid = computed(() => {
    if (skipCache) return false;
    if (!data.value) return false;
    const cachedAt = data.value._cachedAt;
    const CACHE_TTL = 5 * 60 * 1000;
    return cachedAt && Date.now() - cachedAt < CACHE_TTL;
  });

  if (!isCacheValid.value) {
    const {
      data: productsData,
      pending,
      error,
    } = await useLazyFetch<ProductsQueryResponse>(API_ENDPOINTS.PRODUCTS, {
      key,
      query,
      dedupe: "defer",
      transform: (data) => ({
        ...data,
        _cachedAt: Date.now(),
      }),
    });
    data.value = productsData.value;
    isLoading.value = pending.value;
    errorResponse.value = error.value;
  }

  return {
    products: computed(() => data.value?.products ?? []),
    productsCount: computed(() => data.value?.total ?? 0),
    hasProducts: computed(() => (data.value?.products.length ?? 0) > 0),
    pending: isLoading,
    error: errorResponse,
  };
};

export const useCategoriesOrFetch = async () => {
  const nuxtApp = useNuxtApp();
  const key = "categories-list";
  const isLoading = ref(false);
  const errorResponse = ref<Error | undefined>(undefined);

  const getCachedData = computed(
    (): (GetCategoriesResponse & { _cachedAt?: string }) | undefined => {
      const cached = nuxtApp.isHydrating
        ? nuxtApp.payload.data[key]
        : nuxtApp.static.data[key];

      if (!cached) return undefined;

      const _cachedAtRaw = cached._cachedAt;
      if (!_cachedAtRaw) return undefined;

      const CACHE_TTL = 60_000;
      const _cachedAt = new Date(_cachedAtRaw);
      if (isNaN(_cachedAt.getTime())) return undefined;
      if (_cachedAt.getTime() + CACHE_TTL < Date.now()) return undefined;

      return typeof structuredClone === "function"
        ? structuredClone(cached)
        : JSON.parse(JSON.stringify(cached));
    },
  );

  let data = getCachedData.value;

  if (!data) {
    const {
      data: categoriesData,
      pending,
      error,
    } = await useLazyFetch<GetCategoriesResponse>(API_ENDPOINTS.CATEGORIES, {
      key,
      dedupe: "defer",
      transform: (data) => ({
        ...data,
        _cachedAt: Date.now(),
      }),
    });
    data = categoriesData.value;
    isLoading.value = pending.value;
    errorResponse.value = error.value;
  }

  return {
    categories: computed(() => data?.categories ?? []),
    hasCategories: computed(() => (data?.categories.length ?? 0) > 0),
    pending: isLoading,
    error: errorResponse,
  };
};

export const useClearCache = () => {
  const nuxtApp = useNuxtApp();

  const clearProductsCache = () => {
    if (nuxtApp.payload.data["get-products"]) {
      delete nuxtApp.payload.data["get-products"];
    }
    if (nuxtApp.static.data["get-products"]) {
      delete nuxtApp.static.data["get-products"];
    }
  };

  const clearCategoriesCache = () => {
    if (nuxtApp.payload.data["categories-list"]) {
      delete nuxtApp.payload.data["categories-list"];
    }
    if (nuxtApp.static.data["categories-list"]) {
      delete nuxtApp.static.data["categories-list"];
    }
  };

  const clearAllCache = () => {
    clearProductsCache();
    clearCategoriesCache();
  };

  return {
    clearProductsCache,
    clearCategoriesCache,
    clearAllCache,
  };
};
