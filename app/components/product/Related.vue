<script setup lang="ts">
interface Props {
  productId: number;
}

const { productId } = defineProps<Props>();

const { products, pending, error } = useRelatedProducts(productId);
const hasProducts = computed(() => (products.value?.length ?? 0) > 0);
</script>

<template>
  <div class="mt-12">
    <h2 class="text-2xl font-semibold mb-6">You might also like</h2>

    <div
      v-if="pending"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
    >
      <SkeletonCard v-for="i in 4" :key="i" />
    </div>

    <div v-else-if="error" class="text-red-500 p-4 bg-red-50 rounded">
      Failed to load related products. Please try again.
    </div>

    <ProductGrid
      v-else-if="hasProducts"
      :products="products"
      class="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
    />

    <div v-else class="text-gray-500 text-center py-8">
      No related products found.
    </div>
  </div>
</template>
