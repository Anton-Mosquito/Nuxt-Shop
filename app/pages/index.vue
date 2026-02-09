<script setup lang="ts">
import { ROUTES, LIMIT } from "~/constants";

useSeoMeta({
  title: "Home - Nuxt Shop",
  description: "Welcome to Nuxt Shop - your destination for quality jewelry.",
  ogDescription: "Welcome to Nuxt Shop - your destination for quality jewelry.",
});

useHeadSafe(() => {
  const requestURL = useRequestURL();
  const origin = requestURL.origin;

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Nuxt Shop",
    description: "Your destination for quality jewelry.",
    url: origin,
    potentialAction: {
      "@type": "SearchAction",
      target: new URL(
        "/catalog?search={search_term_string}",
        origin,
      ).toString(),
      "query-input": "required name=search_term_string",
    },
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

const { products, hasProducts, pending, error } = await useProductsOrFetch({
  query: { limit: LIMIT, offset: 0 },
});
</script>

<template>
  <div class="max-w-[1248px] mx-auto px-4 pb-20">
    <ProductSlider v-if="hasProducts" :products="products" />

    <section class="mt-20">
      <div class="flex justify-between items-center mb-8">
        <h2 class="text-2xl font-normal text-[var(--color-black)] md:text-2xl">
          Recent Arrivals
        </h2>
        <NuxtLink
          :to="ROUTES.CATALOG"
          class="text-[var(--color-accent)] no-underline text-sm transition-colors hover:text-[var(--color-accent-dark)]"
          prefetch
          >All products</NuxtLink
        >
      </div>

      <div
        v-if="pending"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <SkeletonCard v-for="i in LIMIT" :key="i" />
      </div>

      <div v-else-if="error" class="text-red-500 p-4 bg-red-50 rounded">
        Failed to load recent arrivals. Please try again.
      </div>

      <ProductGrid v-else-if="products && hasProducts" :products="products" />

      <div v-else class="text-gray-500 text-center py-8">
        No products available.
      </div>
    </section>
  </div>
</template>
