import { API_ENDPOINTS } from "~/constants";

export const useRelatedProducts = (productId: Ref<number> | number) => {
  const id = isRef(productId) ? productId : ref(productId);

  const { data, pending, error, refresh } = useLazyFetch<ProductsQueryResponse>(
    API_ENDPOINTS.PRODUCTS,
    {
      key: () => `related-products-${id.value}`,
      query: computed(() => ({
        limit: 4,
        related_to: id.value,
      })),
      server: false,
      immediate: true,
    },
  );

  return {
    products: computed(() => data.value?.products ?? []),
    hasProducts: computed(() => (data.value?.products.length ?? 0) > 0),
    pending,
    error,
    refresh,
  };
};

export const useProductReviews = (productId: Ref<number> | number) => {
  const id = isRef(productId) ? productId : ref(productId);
  const shouldLoad = ref(false);

  const { data, pending, error, refresh } = useLazyAsyncData(
    () => `reviews-${id.value}`,
    async () => {
      if (!shouldLoad.value) return null;

      const reviews = await $fetch(
        `${API_ENDPOINTS.PRODUCTS}/${id.value}/reviews`,
      );
      return reviews;
    },
    {
      server: false,
      watch: [shouldLoad, id],
    },
  );

  const loadReviews = () => {
    shouldLoad.value = true;
  };

  return {
    reviews: data,
    pending,
    error,
    refresh,
    loadReviews,
    isLoaded: shouldLoad,
  };
};

export const useLazyOnVisible = <T>(
  url: string,
  options?: {
    key?: string;
    threshold?: number;
  },
) => {
  const { key = url, threshold = 0.1 } = options ?? {};
  const shouldFetch = ref(false);
  const elementRef = ref<HTMLElement>();

  onMounted(() => {
    if (!elementRef.value) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          shouldFetch.value = true;
          observer.disconnect();
        }
      },
      { threshold },
    );

    observer.observe(elementRef.value);

    onUnmounted(() => observer.disconnect());
  });

  const { data, pending, error } = useLazyFetch<T>(url, {
    key,
    server: false,
    immediate: false,
    watch: [shouldFetch],
    query: computed(() => (shouldFetch.value ? {} : { skip: true })),
  });

  return {
    data,
    pending,
    error,
    elementRef,
    isVisible: shouldFetch,
  };
};
