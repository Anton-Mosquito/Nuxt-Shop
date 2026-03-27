<script setup lang="ts">
import { API_ENDPOINTS } from "~/constants";

const { data, pending, error, elementRef } =
  useLazyOnVisible<GetCategoriesResponse>(API_ENDPOINTS.CATEGORIES, {
    key: "popular-categories",
  });

const sectionRef = elementRef;
const hasCategories = computed(() => (data.value?.categories?.length ?? 0) > 0);
</script>

<template>
  <section ref="sectionRef" class="mt-16">
    <h2 class="text-2xl font-semibold mb-6">Popular Categories</h2>

    <div
      v-if="pending"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
    >
      <div
        v-for="i in 4"
        :key="i"
        class="h-32 bg-gray-200 rounded animate-pulse"
      ></div>
    </div>

    <div v-else-if="error" class="text-red-500 p-4 bg-red-50 rounded">
      Failed to load categories. Please try again.
    </div>

    <div
      v-else-if="data && hasCategories"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
    >
      <NuxtLink
        v-for="category in data.categories.slice(0, 4)"
        :key="category.id"
        :to="`/catalog?category=${category.slug}`"
        class="group relative h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg p-6 text-white no-underline overflow-hidden hover:shadow-lg transition-shadow"
      >
        <div class="relative z-10">
          <h3 class="text-lg font-semibold mb-2">{{ category.name }}</h3>
          <p class="text-sm opacity-90">Explore products</p>
        </div>
        <div
          class="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity"
        ></div>
      </NuxtLink>
    </div>

    <div v-else class="text-gray-500 text-center py-8">
      No categories available.
    </div>
  </section>
</template>
