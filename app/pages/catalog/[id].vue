<script setup lang="ts">
import type { Tab } from "~/types";
import {
  PRODUCT_TABS,
  MESSAGES,
  ERROR_MESSAGES,
  API_ENDPOINTS,
} from "~/constants";

const route = useRoute();
const { showLoader, hideLoader } = usePageLoader();

const productId = computed(() => String(route.params.id ?? ""));

const { data, error, status } = await useLazyFetch<GetProductResponse>(
  () => `${API_ENDPOINTS.PRODUCTS}/${productId.value}`,
  {
    key: () => `product-${productId.value}`,
    watch: [productId],
  },
);

const { activeTab, productTabs } = useTabManager();
const {
  reviewCount,
  productImages,
  productDescription,
  product,
  productTitle,
  reviews,
} = useData();
const { canonicalUrl, ogImage } = useSeo();

useSeoMeta({
  title: () => `${productTitle.value} - Nuxt Shop`,
  description: () => productDescription.value,
  ogTitle: () => `${productTitle.value} - Nuxt Shop`,
  ogDescription: () => productDescription.value,
  ogUrl: () => canonicalUrl.value,
  ogImage: () => ogImage.value,

  twitterCard: "summary_large_image",
  twitterTitle: () => `${productTitle.value} - Nuxt Shop`,
  twitterDescription: () => productDescription.value,
  twitterImage: () => ogImage.value,
});

useHeadSafe(() => {
  if (!product.value) return {};

  const requestURL = useRequestURL();
  const productUrl = canonicalUrl.value;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.value.title,
    description: product.value.description ?? undefined,
    image: product.value.images?.length
      ? product.value.images.map((src) =>
          new URL(useImageUrl(src), requestURL.origin).toString(),
        )
      : [ogImage.value],
    sku: product.value.sku ?? undefined,
    brand: product.value.brand
      ? {
          "@type": "Brand",
          name: product.value.brand,
        }
      : undefined,
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "USD",
      price: product.value.price,
      availability: product.value.availabilityStatus
        ? `https://schema.org/${product.value.availabilityStatus.replace(/\s+/g, "")}`
        : "https://schema.org/InStock",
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

watch(
  status,
  (newStatus) => {
    if (newStatus === "pending") {
      showLoader(MESSAGES.LOADING_PRODUCT_DETAILS);
    } else {
      hideLoader();
    }
  },
  { immediate: true },
);

watch(error, (newError) => {
  if (!newError) return;

  showError({
    statusCode: newError.statusCode || 500,
    statusMessage: newError.statusMessage || ERROR_MESSAGES.PRODUCT_NOT_FOUND,
    fatal: true,
  });
});

function useSeo() {
  const { canonicalUrl } = useCanonicalHead(
    () => `/catalog/${productId.value}`,
  );

  const ogImage = useDefaultOgImage(
    () =>
      product.value?.thumbnail ||
      product.value?.images?.[0] ||
      "/placeholder-600.png",
  );

  return {
    canonicalUrl,
    ogImage,
  };
}

function useData() {
  const product = computed(() => data.value?.product);
  const reviews = computed(() => data.value?.reviews ?? []);
  const reviewCount = computed(() => reviews.value.length);
  const productTitle = computed(() => product.value?.title ?? "Product");

  const productDescription = computed(
    () => product.value?.description || MESSAGES.NO_DESCRIPTION,
  );

  const productImages = computed(() => {
    if (!product.value?.images || product.value.images.length === 0) {
      return ["/placeholder.jpg"];
    }
    return product.value.images;
  });

  return {
    reviewCount,
    productImages,
    productDescription,
    product,
    productTitle,
    reviews,
  };
}

function useTabManager() {
  const activeTab = ref("description");

  const productTabs = computed<Tab[]>(() =>
    PRODUCT_TABS.map((tab) => {
      if (tab.id !== "reviews") return tab;

      return {
        ...tab,
        badge: reviewCount.value,
      };
    }),
  );

  return {
    activeTab,
    productTabs,
  };
}
</script>

<template>
  <div class="p-0">
    <UiPageLoader />

    <div v-if="product">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-10">
        <ProductImageGallery
          :images="productImages"
          :alt="product.title"
          solid
        />
        <ProductInfo
          :product="product"
          :reviews="reviews"
          :review-count="reviewCount"
        />
      </div>

      <ClientOnly>
        <LazyProductRelated :product-id="product.id" hydrate-on-idle />
      </ClientOnly>

      <LazyUiTabs
        v-model="activeTab"
        :tabs="productTabs"
        lazy
        hydrate-on-visible
      >
        <template #description>
          <div class="max-w-3xl text-sm leading-relaxed text-gray-600 mb-4">
            <p>
              {{ productDescription }}
            </p>
          </div>
        </template>
        <template #reviews>
          <LazyProductReviews :product-id="product.id" hydrate-on-visible />
        </template>
        <template #specifications>
          <div class="max-w-3xl text-sm leading-relaxed text-gray-600">
            <p>Specifications will be added later...</p>
          </div>
        </template>
      </LazyUiTabs>
    </div>
  </div>
</template>
