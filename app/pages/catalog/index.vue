<script setup lang="ts">
import {
  LIMIT,
  DEBOUNCE_DELAY,
  MIN_PRICE,
  MAX_PRICE,
  DEFAULT_PAGE,
} from "~/constants";

const { canonicalUrl } = useCanonicalHead(() => "/catalog");

useSeoMeta({
  title: "Catalog - Nuxt Shop",
  description: "Browse our extensive catalog of products at Nuxt Shop.",
  ogDescription: "Browse our extensive catalog of products at Nuxt Shop.",
  ogTitle: "Catalog - Nuxt Shop",
  ogUrl: () => canonicalUrl.value,
});

useHeadSafe(() => {
  const requestURL = useRequestURL();
  const origin = requestURL.origin;

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: new URL("/", origin).toString(),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Catalog",
        item: new URL("/catalog", origin).toString(),
      },
    ],
  };

  return {
    script: [
      {
        type: "application/ld+json",
        children: JSON.stringify(schema),
      },
    ],
  };
});

const { announceSearchResults, announceFilterApplied } =
  useAccessibilityAnnouncer();

const search = useSyncedQuery("search", "", DEBOUNCE_DELAY);
const category = useSyncedQuery("category", "");
const priceFrom = useSyncedQuery("price_from", MIN_PRICE, DEBOUNCE_DELAY);
const priceTo = useSyncedQuery("price_to", MAX_PRICE, DEBOUNCE_DELAY);
const hasDiscount = useSyncedQuery("has_discount", false);

const { currentPage, offset } = useRoutePagination(LIMIT);
const { products, pending, totalPages } = await useProducts();
const { categoriesSelect } = await useCategories();
const { clearAllFilters, hasActiveFilters, activeFiltersCount } = useFilters();

async function useProducts() {
  const apiQuery = computed(() => ({
    limit: LIMIT,
    offset: offset.value,
    category: category.value || undefined,
    search: search.debounced.value || undefined,
    price_from:
      priceFrom.debounced.value === MIN_PRICE
        ? undefined
        : String(priceFrom.debounced.value),
    price_to:
      priceTo.debounced.value === MAX_PRICE
        ? undefined
        : String(priceTo.debounced.value),
    has_discount: hasDiscount.value ? "true" : undefined,
  }));

  const { products, pending, productsCount } = await useProductsOrFetch({
    query: apiQuery,
    skipCache: true,
  });

  const totalPages = computed(() =>
    Math.max(DEFAULT_PAGE, Math.ceil(Number(productsCount.value) / LIMIT)),
  );

  watch([productsCount, search], ([count, query]) => {
    if (query?.trim()) {
      announceSearchResults(Number(count), query);
    }
  });

  return { products, pending, totalPages };
}

async function useCategories() {
  const { categories } = await useCategoriesOrFetch();

  const selectDefault = {
    value: "",
    label: "Select a category",
  };

  const categoriesSelect = computed(() =>
    [selectDefault].concat(
      categories.value.map((cat) => ({
        value: `${cat.slug}`,
        label: cat.name,
      })) ?? [],
    ),
  );

  watch(category, (newCategory) => {
    if (newCategory) {
      const categoryName =
        categories.value.find((cat) => cat.slug === newCategory)?.name ||
        newCategory;
      announceFilterApplied(`Category: ${categoryName}`);
    }
  });

  return { categories, categoriesSelect };
}

function useFilters() {
  const { hasActiveFilters, activeFiltersCount } = useRouteFilters();

  const clearAllFilters = () => {
    search.value = "";
    category.value = "";
    priceFrom.value = MIN_PRICE;
    priceTo.value = MAX_PRICE;
    hasDiscount.value = false;
    announceFilterApplied("All filters cleared");
  };

  return {
    hasActiveFilters,
    clearAllFilters,
    activeFiltersCount,
  };
}

watch([priceFrom, priceTo], ([from, to]) => {
  if (from !== MIN_PRICE || to !== MAX_PRICE) {
    announceFilterApplied(`Price range: $${from} - $${to}`);
  }
});

watch(hasDiscount, (newVal) => {
  announceFilterApplied(
    newVal ? "Showing discounted items only" : "Showing all items",
  );
});
</script>

<template>
  <section class="catalog-page">
    <div class="flex items-center justify-between mb-12">
      <h1 class="text-3xl font-normal">Product catalog</h1>
      <div v-if="hasActiveFilters" class="flex items-center gap-2">
        <span class="text-sm text-gray-600">
          {{ activeFiltersCount }} active filter{{
            activeFiltersCount > 1 ? "s" : ""
          }}
        </span>
        <UiButton variant="outline" size="small" @click="clearAllFilters">
          Clear all
        </UiButton>
      </div>
    </div>
    <div class="flex flex-col lg:flex-row gap-6 lg:gap-9">
      <div class="w-full lg:w-[260px] flex flex-col gap-6">
        <div class="relative">
          <UiInput
            v-model="search"
            variant="default"
            placeholder="Search..."
            icon="mdi:magnify"
          />
        </div>
        <UiSelect v-model="category" :options="categoriesSelect" />
        <UiRangeSlider
          v-model:min-value="priceFrom"
          v-model:max-value="priceTo"
          :min="MIN_PRICE"
          :max="MAX_PRICE"
          locale="en-US"
          currency="USD"
          spacing="medium"
          bold
        />
        <UiToggle v-model="hasDiscount" />
      </div>
      <div class="flex-1">
        <ProductGrid :products="products ?? []" :is-loading="pending" />
        <UiPagination
          v-if="totalPages > DEFAULT_PAGE"
          :current-page="currentPage"
          :total-pages="totalPages"
          base-url="/catalog"
        />
      </div>
    </div>

    <LazyCatalogPopularCategories hydrate-on-visible />
  </section>
</template>
