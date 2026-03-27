// export const useTheme = () => {
//   const appConfig = useAppConfig();

//   const colors = computed(() => appConfig.theme.colors);
//   const borderRadius = computed(() => appConfig.theme.borderRadius);

//   return {
//     colors,
//     borderRadius,
//   };
// };

// 🎓 DAY 1 / DAY 7 — useAppConfig: build-time feature flags.
// Composable is reactive — if app.config.ts changes at build time, this updates.
export const useFeatureFlags = () => {
  const appConfig = useAppConfig();

  const isFeatureEnabled = (feature: keyof typeof appConfig.features) =>
    appConfig.features[feature];

  return {
    features: appConfig.features,
    isFeatureEnabled,
  };
};

export const useUIConfig = () => {
  const appConfig = useAppConfig();

  return {
    toastDuration: appConfig.ui.toastDuration,
    loadingDelay: appConfig.ui.loadingDelay,
  };
};
