export const useRouteQuery = <T extends string | number | boolean>(
  key: string,
  defaultValue: T,
  transform?: (value: string) => T,
): Ref<T> => {
  const route = useRoute();

  return computed(() => {
    const value = route.query[key];

    if (value == null) {
      return defaultValue;
    }

    const strValue = Array.isArray(value) ? value[0] : value;

    if (transform && strValue) {
      return transform(strValue);
    }

    if (typeof defaultValue === "number") {
      return (Number(strValue) || defaultValue) as T;
    }

    if (typeof defaultValue === "boolean") {
      return (strValue === "true") as T;
    }

    return strValue as T;
  });
};

export const useRouteQueries = <T extends Record<string, unknown>>(schema: {
  [K in keyof T]: { default: T[K]; transform?: (v: string) => T[K] };
}) => {
  const route = useRoute();

  return computed(() => {
    const result = {} as T;

    for (const [key, config] of Object.entries(schema)) {
      const value = route.query[key];
      const strValue = Array.isArray(value) ? value[0] : value;

      if (strValue == null) {
        result[key as keyof T] = config.default;
        continue;
      }

      result[key as keyof T] = config.transform
        ? config.transform(strValue as string)
        : (strValue as T[keyof T]);
    }

    return result;
  });
};

export const useRoutePagination = (itemsPerPage = 12) => {
  const route = useRoute();

  const currentPage = computed(() => {
    const page = Number(route.query.page);
    return page > 0 ? page : 1;
  });

  const offset = computed(() => (currentPage.value - 1) * itemsPerPage);

  const limit = computed(() => {
    const limit = Number(route.query.limit);
    return limit > 0 ? limit : itemsPerPage;
  });

  return {
    currentPage,
    offset,
    limit,
    itemsPerPage,
  };
};

export const useRouteFilters = () => {
  const route = useRoute();

  const filters = computed(() => ({
    search: route.query.search?.toString() || "",
    category: route.query.category?.toString() || "",
    priceFrom: Number(route.query.price_from) || undefined,
    priceTo: Number(route.query.price_to) || undefined,
    hasDiscount: route.query.has_discount === "true",
    sortBy: route.query.sort_by?.toString() || "created_at",
    sortOrder: (route.query.sort_order?.toString() || "desc") as "asc" | "desc",
  }));

  const hasActiveFilters = computed(() => {
    const f = filters.value;
    return !!(
      f.search ||
      f.category ||
      f.priceFrom ||
      f.priceTo ||
      f.hasDiscount
    );
  });

  const activeFiltersCount = computed(() => {
    let count = 0;
    const f = filters.value;

    if (f.search) count++;
    if (f.category) count++;
    if (f.priceFrom) count++;
    if (f.priceTo) count++;
    if (f.hasDiscount) count++;

    return count;
  });

  return {
    filters,
    hasActiveFilters,
    activeFiltersCount,
  };
};

type SyncedQueryRef<T> = Ref<T> & { debounced: Ref<T> };

export const useSyncedQuery = <T extends string | number | boolean>(
  key: string,
  defaultValue: T,
  delay?: number,
): SyncedQueryRef<T> => {
  const route = useRoute();
  const router = useRouter();
  const value = ref<T>(defaultValue) as Ref<T>;

  const debounced = delay ? refDebounced(value, delay) : value;

  watchEffect(() => {
    const queryValue = route.query[key];
    if (queryValue !== undefined) {
      if (typeof defaultValue === "number") {
        value.value = Number(queryValue) as T;
      } else if (typeof defaultValue === "boolean") {
        value.value = (queryValue === "true") as T;
      } else {
        value.value = queryValue as T;
      }
    }
  });

  watch(debounced, (newValue) => {
    const query = { ...route.query };

    if (newValue === defaultValue) {
      const { [key]: _, ...rest } = query;
      router.replace({ query: rest });
    } else {
      router.replace({ query: { ...query, [key]: String(newValue) } });
    }
  });

  return Object.assign(value, { debounced });
};
