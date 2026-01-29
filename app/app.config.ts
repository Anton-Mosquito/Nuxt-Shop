export default defineAppConfig({
  theme: {},
  features: {
    enableWishlist: true,
    enableReviews: true,
    enableChat: false,
    enablePayments: true,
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
