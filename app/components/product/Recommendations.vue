<script setup lang="ts">
import { API_ENDPOINTS } from "~/constants";

interface Props {
  title: string;
  excludeIds: number[];
  cacheKeyPrefix: string;
}

const { title, excludeIds, cacheKeyPrefix } = defineProps<Props>();

const { data, pending, error, elementRef } =
  useLazyOnVisible<ProductsQueryResponse>(
    `${API_ENDPOINTS.PRODUCTS}?limit=3&exclude_ids=${excludeIds.join(",")}`,
    { key: `${cacheKeyPrefix}-recommendations-${excludeIds.join("-")}` },
  );

const sectionRef = elementRef;
const hasProducts = computed(() => (data.value?.products?.length ?? 0) > 0);
</script>

<template>
  <section ref="sectionRef">
    <h2 class="text-2xl font-semibold mb-6">{{ title }}</h2>

    <div
      v-if="pending"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      <SkeletonCard v-for="i in 3" :key="i" />
    </div>

    <div v-else-if="error" class="text-red-500 p-4 bg-red-50 rounded">
      Failed to load recommendations. Please try again.
    </div>

    <div
      v-else-if="data && hasProducts"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-16 gap-x-3 max-w-full [&>*]:w-full [&>*]:max-w-full"
    >
      <ProductCard
        v-for="product in data.products"
        :key="product.id"
        :product="product"
      />
    </div>

    <div v-else class="text-gray-500 text-center py-8">
      No recommendations available.
    </div>
  </section>
</template>
