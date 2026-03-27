<!--
  🎓 DAY 7 — Mega-project: Checkout Page
  Tут зібрані ВСІ composables, вивчені за 6 днів.

  DAY 1 ── useRuntimeConfig, useNuxtApp, useState, useAppConfig
  DAY 2 ── useFetch, useNuxtData, callOnce
  DAY 3 ── useRoute, useRouter, useNavigationConfirmation
  DAY 4 ── useSeoMeta, useCanonicalHead
  DAY 5 ── (сервер: getRequestContext, useResponseHeader → index.post.ts)
  DAY 6 ── usePreviewMode (useDashboardPreview), useThemeMode
-->
<script setup lang="ts">
import type { GuestOrderInput, ShippingDetailsRequired } from "~~/shared/schemas/order.schema";
import { API_ENDPOINTS, ROUTES } from "~/constants";

// ─── Page meta ───────────────────────────────────────────────────────────────
definePageMeta({ title: "Checkout" });

// ─── DAY 4 — useSeoMeta + useCanonicalHead ───────────────────────────────────
const { canonicalUrl } = useCanonicalHead(() => "/checkout");
useSeoMeta({
  title: "Checkout — Nuxt Shop",
  description: "Complete your order securely.",
  ogTitle: "Checkout — Nuxt Shop",
  ogDescription: "Complete your order securely.",
  ogUrl: () => canonicalUrl.value,
  // 🎓 No indexing for the checkout page — private user flow.
  robots: "noindex, nofollow",
});

// ─── DAY 1 — useRuntimeConfig ────────────────────────────────────────────────
// 🎓 Public config is available on both server AND client.
// Private config (token, api_url) is server-only.
const config = useRuntimeConfig();

// ─── DAY 1 — useAppConfig ────────────────────────────────────────────────────
// 🎓 Build-time config from app.config.ts — no reactivity needed.
const appConfig = useAppConfig();
const features = appConfig.features;

// ─── DAY 1 — useNuxtApp ──────────────────────────────────────────────────────
// 🎓 Access Nuxt internals: hooks, $router, $fetch, provide/inject.
const nuxtApp = useNuxtApp();

// ─── DAY 1 — useUserSession (nuxt-auth-utils) ────────────────────────────────
const { loggedIn, user } = useUserSession();

// ─── Cart — useNuxtData (Day 2) + useCart ────────────────────────────────────
// 🎓 useNuxtData reads what was already fetched under the "cart" key
// (populated by callOnce on the cart page). Zero extra requests.
const { data: cachedCart } = useNuxtData<CartResponse>("cart");

// Fallback: if the user lands directly on /checkout, fetch it now.
// 🎓 callOnce ensures this only runs once per navigation (SSR or client).
const { items: cartItems, fetchCart, loading: cartLoading } = useCart();
await callOnce("checkout-cart-init", async () => {
  if (!cachedCart.value) await fetchCart();
}, { mode: "navigation" });

// ─── DAY 3 — useRouter: redirect if cart is empty ────────────────────────────
// 🎓 Programmatic navigation inside setup is valid before mount.
if (!cartItems.value.length && !cartLoading.value) {
  await navigateTo(ROUTES.CART);
}

// ─── DAY 1 — useState: multi-step form ───────────────────────────────────────
// 🎓 useState is SSR-safe and shared across components in the same tree.
const step = useState<"details" | "review" | "submitting">(
  "checkout-step",
  () => "details",
);

// ─── DAY 3 — useNavigationConfirmation ───────────────────────────────────────
// 🎓 Pass a Ref<boolean> that turns true once the user starts typing.
// The composable listens to beforeunload and asks for confirmation.
const hasUnsavedChanges = ref(false);
const { confirmNavigation } = useNavigationConfirmation(hasUnsavedChanges);

const activateGuard = () => { hasUnsavedChanges.value = true; };

// ─── Form state ──────────────────────────────────────────────────────────────
const guestForm = reactive<GuestOrderInput>({
  email: "",
  password: "",
  name: "",
  phone: "",
  address: "",
});
const authForm = reactive<ShippingDetailsRequired>({
  name: user.value?.email?.split("@")[0] ?? "",
  phone: "",
  address: "",
});

const submitting = ref(false);
const submitError = ref<string | null>(null);

// ─── DAY 2 — useFetch: server-side cart re-validation before submit ───────────
// 🎓 We re-validate the cart on the server right before sending the order.
// lazy: true means it won't block the page render; we call `execute()` manually.
const {
  data: validatedCart,
  execute: revalidateCart,
  status: revalidationStatus,
} = useFetch<CartResponse>(API_ENDPOINTS.CART, {
  lazy: true,
  immediate: false,
  // 🎓 key prevents collision with the "cart" key used on the cart page.
  key: "checkout-cart-validate",
  // 🎓 getCachedData: reuse the cached value if it's <30s old.
  getCachedData(key) {
    const payload = nuxtApp.payload.data[key];
    if (!payload) return undefined;
    const age = Date.now() - (payload._fetchedAt ?? 0);
    return age < 30_000 ? payload : undefined;
  },
  transform(data: CartResponse) {
    return { ...data, _fetchedAt: Date.now() };
  },
});

// ─── Submit order ─────────────────────────────────────────────────────────────
const submitOrder = async () => {
  submitting.value = true;
  submitError.value = null;
  step.value = "submitting";

  // 🎓 DAY 1 — useNuxtApp hook: trigger global loading indicator.
  await nuxtApp.callHook("page:loading:start");

  try {
    // Re-validate cart so prices are fresh from the server.
    await revalidateCart();

    if (!validatedCart.value?.items.length) {
      submitError.value = "Your cart is empty. Please add items before checking out.";
      step.value = "details";
      return;
    }

    const items = validatedCart.value.items.map((i) => ({
      productId: i.product.id,
      quantity: i.quantity,
    }));

    // Choose endpoint based on auth state.
    // 🎓 loggedIn is a Ref<boolean> from nuxt-auth-utils.
    let orderId: number;

    if (loggedIn.value) {
      // Auth flow — no customer data needed.
      const res = await $fetch<{ id: number }>(API_ENDPOINTS.ORDERS_AUTH, {
        method: "POST",
        body: { items },
      });
      orderId = res.id;
    } else {
      // Guest flow — full customer details required.
      const res = await $fetch<{ id: number }>(API_ENDPOINTS.ORDERS, {
        method: "POST",
        body: { items, customer: guestForm },
      });
      orderId = res.id;
    }

    // Disable guard — order was placed successfully.
    hasUnsavedChanges.value = false;

    // 🎓 DAY 3 — useRouter: push to success page with order ID.
    // We use confirmNavigation so any remaining guard is bypassed gracefully.
    await confirmNavigation(`${ROUTES.CHECKOUT_SUCCESS}/${orderId}`);
  } catch (e: unknown) {
    const msg =
      e instanceof Error ? e.message : "Order failed. Please try again.";
    submitError.value = msg;
    step.value = "details";
    console.error("[checkout] order error:", e);
  } finally {
    submitting.value = false;
    await nuxtApp.callHook("page:loading:end");
  }
};

// ─── DAY 6 — usePreviewMode: show debug payload in dev/preview ───────────────
// 🎓 Activates via ?preview=dashboard-preview in the URL.
const { enabled: previewMode, state: previewState } = usePreviewMode({
  shouldEnable: (token) =>
    token === (config.public.preview_secret || "dashboard-preview"),
});
</script>

<template>
  <div class="container max-w-4xl px-4 py-12 mx-auto">
    <h1 class="mb-8 text-3xl font-bold">Checkout</h1>

    <!-- DAY 6 — Preview Mode debug overlay -->
    <div
      v-if="previewMode"
      class="p-4 mb-6 text-sm border-2 rounded-lg bg-amber-50 border-amber-400"
    >
      <p class="mb-2 font-bold text-amber-800">⚠️ Preview Mode</p>
      <pre class="overflow-auto text-xs text-amber-700">{{
        JSON.stringify(previewState, null, 2)
      }}</pre>
    </div>

    <!-- DAY 1 — useAppConfig feature flag -->
    <div
      v-if="!features.enableCheckout"
      class="p-6 border border-yellow-300 rounded-lg bg-yellow-50"
    >
      <p class="text-yellow-800">
        Checkout is temporarily disabled. Please try again later.
      </p>
    </div>

    <div v-else class="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <!-- ── Form ──────────────────────────────────────────────────── -->
      <div class="lg:col-span-2">
        <!-- Step indicator -->
        <div class="flex items-center gap-2 mb-6 text-sm">
          <span
            :class="step === 'details' ? 'font-bold text-black' : 'text-gray-400'"
          >1. Details</span>
          <span class="text-gray-300">→</span>
          <span
            :class="step === 'review' ? 'font-bold text-black' : 'text-gray-400'"
          >2. Review</span>
          <span class="text-gray-300">→</span>
          <span
            :class="step === 'submitting' ? 'font-bold text-black' : 'text-gray-400'"
          >3. Confirm</span>
        </div>

        <!-- Error banner -->
        <div
          v-if="submitError"
          role="alert"
          class="p-4 mb-4 text-red-700 border border-red-200 rounded bg-red-50"
        >
          {{ submitError }}
        </div>

        <!-- ── Guest Form (unauthenticated) ──────────────────────── -->
        <form
          v-if="!loggedIn"
          class="space-y-4"
          @submit.prevent="step = 'review'"
          @input="activateGuard"
        >
          <h2 class="text-lg font-semibold">Your Details</h2>

          <InputField
            v-model="guestForm.name"
            label="Full Name"
            name="name"
            autocomplete="name"
            required
          />
          <InputField
            v-model="guestForm.email"
            label="Email"
            type="email"
            name="email"
            autocomplete="email"
            required
          />
          <InputField
            v-model="guestForm.password"
            label="Create Password"
            type="password"
            name="password"
            autocomplete="new-password"
            required
          />
          <InputField
            v-model="guestForm.phone"
            label="Phone"
            name="phone"
            autocomplete="tel"
            required
          />
          <InputField
            v-model="guestForm.address"
            label="Delivery Address"
            name="address"
            autocomplete="street-address"
            required
          />

          <div class="flex gap-3 pt-2">
            <NuxtLink :to="ROUTES.CART">
              <UiButton variant="outline" type="button">Back to Cart</UiButton>
            </NuxtLink>
            <UiButton
              v-if="step === 'details'"
              type="submit"
              :disabled="submitting"
            >
              Review Order
            </UiButton>
            <UiButton
              v-if="step === 'review'"
              type="button"
              :disabled="submitting || revalidationStatus === 'pending'"
              @click="submitOrder"
            >
              <span v-if="submitting">Placing Order…</span>
              <span v-else>Place Order</span>
            </UiButton>
          </div>
        </form>

        <!-- ── Auth Form (logged in) ─────────────────────────────── -->
        <form
          v-else
          class="space-y-4"
          @submit.prevent="step = 'review'"
          @input="activateGuard"
        >
          <h2 class="text-lg font-semibold">
            Ordering as <span class="font-normal text-gray-600">{{ user?.email }}</span>
          </h2>

          <InputField
            v-model="authForm.name"
            label="Full Name"
            name="name"
            autocomplete="name"
            required
          />
          <InputField
            v-model="authForm.phone"
            label="Phone"
            name="phone"
            autocomplete="tel"
            required
          />
          <InputField
            v-model="authForm.address"
            label="Delivery Address"
            name="address"
            autocomplete="street-address"
            required
          />

          <div class="flex gap-3 pt-2">
            <NuxtLink :to="ROUTES.CART">
              <UiButton variant="outline" type="button">Back to Cart</UiButton>
            </NuxtLink>
            <UiButton
              v-if="step === 'details'"
              type="submit"
              :disabled="submitting"
            >
              Review Order
            </UiButton>
            <UiButton
              v-if="step === 'review'"
              type="button"
              :disabled="submitting || revalidationStatus === 'pending'"
              @click="submitOrder"
            >
              <span v-if="submitting">Placing Order…</span>
              <span v-else>Place Order</span>
            </UiButton>
          </div>
        </form>
      </div>

      <!-- ── Order Summary ─────────────────────────────────────────── -->
      <aside class="p-6 bg-gray-50 rounded-xl h-fit">
        <h2 class="pb-2 mb-4 text-lg font-semibold border-b">Order Summary</h2>

        <ul class="mb-4 space-y-3 text-sm">
          <li
            v-for="item in cartItems"
            :key="item.product.id"
            class="flex justify-between gap-2"
          >
            <span class="truncate">
              {{ item.product.title }}
              <span class="text-gray-500">×{{ item.quantity }}</span>
            </span>
            <span class="font-medium shrink-0">
              ${{ (item.product.price * item.quantity).toFixed(2) }}
            </span>
          </li>
        </ul>

        <!-- DAY 2 — revalidation status badge -->
        <div
          v-if="revalidationStatus === 'pending'"
          class="mb-3 text-xs text-blue-500"
        >
          Validating prices…
        </div>

        <CartOrderSummary />
      </aside>
    </div>
  </div>
</template>
