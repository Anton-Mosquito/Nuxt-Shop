export default defineAppConfig({
  theme: {},
  features: {
    enableWishlist: false,
    enableReviews: false,
    enableChat: false,
    enablePayments: false,
    // 🎓 DAY 7 — useAppConfig: toggle checkout via build-time config
    enableCheckout: true,
  },
  ui: {
    toastDuration: 3000,
    loadingDelay: 300,
  },
  locales: {
    default: "en",
    supported: ["en", "ua"],
  },
  app: {
    name: "Nuxt Shop",
    version: "1.0.0",
    author: "Anton Komarnytskyi",
  },
});
