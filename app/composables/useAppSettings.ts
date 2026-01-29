// export const useTheme = () => {
//   const appConfig = useAppConfig();

//   const colors = computed(() => appConfig.theme.colors);
//   const borderRadius = computed(() => appConfig.theme.borderRadius);

//   return {
//     colors,
//     borderRadius,
//   };
// };

// export const useFeatureFlags = () => {
//   const appConfig = useAppConfig();

//   const isFeatureEnabled = (feature: keyof typeof appConfig.features) =>
//     appConfig.features[feature];

//   return {
//     features: appConfig.features,
//     isFeatureEnabled,
//   };
// };

export const useUIConfig = () => {
  const appConfig = useAppConfig();

  return {
    toastDuration: appConfig.ui.toastDuration,
    loadingDelay: appConfig.ui.loadingDelay,
  };
};
