export default defineAppConfig({
  theme: {},
  features: {
    enableWishlist: false,
    enableReviews: false,
    enableChat: false,
    enablePayments: false,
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
