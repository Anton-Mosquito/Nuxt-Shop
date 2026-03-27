<script setup lang="ts">
import type { OrderProductEntry } from "~/../../shared/types";
import { API_ENDPOINTS, ROUTES } from "~/constants";

// ─── DAY 3 — useRoute ────────────────────────────────────────────────────────
const route = useRoute();
const orderId = String(route.params.id ?? "");

// ─── DAY 4 — useSeoMeta + useCanonicalHead ───────────────────────────────────
// 🎓 useServerSeoMeta: tags rendered only on the server → smaller client bundle.
const { canonicalUrl } = useCanonicalHead(() => `/checkout/success/${orderId}`);

if (import.meta.server) {
  useSeoMeta({
    title: `Order #${orderId} — Confirmed | Nuxt Shop`,
    description: `Your order #${orderId} has been placed successfully. Thank you for shopping with us!`,
    ogTitle: `Order #${orderId} — Confirmed`,
    ogDescription: "Your order is confirmed and being processed.",
    ogUrl: () => canonicalUrl.value,
    robots: "noindex, nofollow",
  });
}

// ─── DAY 2 — useFetch (SSR) ──────────────────────────────────────────────────
// 🎓 Switched from useLazyFetch to useFetch so the data is available
// on the first server render — critical for SEO and order verification.
const { data: order, error } = await useFetch<GetOrderResponse>(
  `${API_ENDPOINTS.ORDERS}/${orderId}`,
  {
    // 🎓 key scoped to orderId prevents stale cache across different orders.
    key: `order-success-${orderId}`,
  },
);

const orderTotal = computed(() => order.value?.total ?? 0);

// ─── DAY 4 — useHeadSafe: Order JSON-LD ─────────────────────────────────────
// 🎓 useHeadSafe sanitises values — safe to interpolate user-facing data.
if (order.value) {
  useHeadSafe({
    script: [
      {
        type: "application/ld+json",
        textContent: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Order",
          orderNumber: String(order.value.id),
          orderStatus: "https://schema.org/OrderProcessing",
          priceCurrency: "USD",
          price: orderTotal.value,
          acceptedOffer: order.value.products?.map((item: OrderProductEntry) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Product",
              name: item.product?.title ?? "",
            },
            price: item.product?.price ?? 0,
          })),
        }),
      },
    ],
  });
}

// ─── DAY 3 — useAccessibilityAnnouncer ───────────────────────────────────────
// 🎓 Announce the success message to screen readers after the page loads.
const { announceSuccess } = useAccessibilityAnnouncer();
onMounted(() => {
  if (order.value) {
    announceSuccess(
      `Order #${orderId} placed successfully. Total: $${orderTotal.value.toFixed(2)}.`,
    );
  }
});
</script>

<template>
  <div class="container max-w-3xl px-4 py-16 mx-auto text-center">
    <div v-if="error" class="text-red-500">
      <h1 class="mb-4 text-2xl font-bold">Order Not Found</h1>
      <p class="mb-6 text-gray-600">
        We couldn't retrieve the order details. It might not exist or you don't
        have permission to view it.
      </p>
      <NuxtLink :to="ROUTES.HOME">
        <UiButton variant="outline">Back to Home</UiButton>
      </NuxtLink>
    </div>

    <div v-else-if="!order" class="text-gray-600">Loading order details...</div>

    <div
      v-else
      class="p-8 bg-white border border-gray-100 shadow-sm rounded-xl"
    >
      <div
        class="flex items-center justify-center w-20 h-20 mx-auto mb-6 text-green-600 rounded-full bg-green-50"
      >
        <Icon name="ic:baseline-check" class="w-10 h-10" aria-hidden="true" />
      </div>

      <h1 class="mb-2 text-3xl font-bold text-gray-900">
        We received your order!
      </h1>
      <p class="mb-8 text-gray-500">
        Order #{{ order?.id }} is now being processed.
      </p>

      <div class="grid gap-6 mb-8 text-left md:grid-cols-2">
        <div class="p-6 rounded-lg bg-gray-50">
          <h3 class="pb-2 mb-4 font-semibold text-gray-900 border-b">
            Order Details
          </h3>
          <dl class="space-y-2 text-sm">
            <div class="flex justify-between">
              <dt class="text-gray-600">Order Number</dt>
              <dd class="font-medium">#{{ order?.id }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-gray-600">Date</dt>
              <dd class="font-medium">
                <NuxtTime
                  :datetime="order?.createdAt"
                  locale="uk-UA"
                  year="numeric"
                  month="long"
                  day="numeric"
                  hour="2-digit"
                  minute="2-digit"
                />
              </dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-gray-600">Email</dt>
              <dd class="pl-2 font-medium truncate">
                {{ order?.user?.email }}
              </dd>
            </div>
          </dl>
        </div>
        <div class="p-6 rounded-lg bg-gray-50">
          <h3 class="pb-2 mb-4 font-semibold text-gray-900 border-b">
            Shipping To
          </h3>
          <address class="space-y-1 text-sm not-italic text-gray-600">
            <p class="font-medium text-gray-900">{{ order?.user?.name }}</p>
            <p>{{ order?.user?.deliveryAddress }}</p>
            <p>{{ order?.user?.phone }}</p>
          </address>
        </div>
      </div>

      <div class="mb-8 overflow-hidden text-left border rounded-lg">
        <div
          class="px-6 py-3 text-sm font-semibold text-gray-700 border-b bg-gray-50"
        >
          Items Ordered
        </div>
        <div class="divide-y">
          <div
            v-for="op in order?.products ?? []"
            :key="op.productId"
            class="flex items-center justify-between p-4 hover:bg-gray-50"
          >
            <div class="flex items-center gap-4">
              <div
                class="flex-shrink-0 w-12 h-12 overflow-hidden bg-gray-200 rounded"
              >
                <img
                  v-if="op.product?.thumbnail"
                  :src="op.product?.thumbnail"
                  class="object-cover w-full h-full"
                />
              </div>
              <div>
                <div class="font-medium text-gray-900">
                  {{ op.product?.title }}
                </div>
                <div class="text-xs text-gray-500">Qty: {{ op.quantity }}</div>
              </div>
            </div>
            <div class="font-medium text-gray-900">
              ${{ (op.product?.final_line_price ?? 0).toFixed(2) }}
            </div>
          </div>
        </div>
        <div
          class="flex items-center justify-between px-6 py-4 border-t bg-gray-50"
        >
          <span class="font-bold text-gray-900">Total</span>
          <span class="text-xl font-bold text-gray-900"
            >${{ (orderTotal ?? 0).toFixed(2) }}</span
          >
        </div>
      </div>

      <NuxtLink :to="ROUTES.HOME">
        <UiButton size="large" class="px-8">Continue Shopping</UiButton>
      </NuxtLink>
    </div>
  </div>
</template>
