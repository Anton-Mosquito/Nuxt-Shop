/**
 * 🎓 DAY 6: usePreviewMode
 *
 * usePreviewMode дозволяє перемикати "режим попереднього перегляду"
 * (draft content, unpublished data, debug overlays) без повного
 * перезавантаження сторінки.
 *
 * Nuxt передає ?preview=<token> (або cookie __nuxt_preview) у URL,
 * потім shouldEnable отримує цей токен і вирішує: увімкнути чи ні.
 *
 * usePreviewMode повертає:
 *   enabled  — Ref<boolean>, чи активна попередній перегляд
 *   state    — Ref<T>,       довільний стан, що шариться між сторінками
 */

// 🎓 Must extend Record<string, unknown> to satisfy Nuxt's EnteredState constraint
export interface DashboardPreviewState extends Record<string, unknown> {
  showDraftOrders: boolean;
  showDraftProducts: boolean;
  showDebugBadges: boolean;
}

export const useDashboardPreview = () => {
  const config = useRuntimeConfig();

  // 🎓 usePreviewMode<State>(options)
  //   shouldEnable — перевіряє токен (query/cookie ?preview=TOKEN)
  //   onEnable    — викликається одразу після активації
  //   onDisable   — викликається після вимкнення
  // ──────────────────────────────────────────────────────────────
  const { enabled, state } = usePreviewMode<DashboardPreviewState>({
    // Return true → preview ON; false → preview OFF
    shouldEnable: (token) => {
      // In production compare with a real secret; here we use
      // runtimeConfig so it's not hard-coded in client bundle.
      const secret = config.public.previewSecret ?? "dashboard-preview";
      return token === secret;
    },

    // Called once when preview turns ON
    onEnable(previewState: DashboardPreviewState) {
      previewState.showDraftOrders = true;
      previewState.showDraftProducts = true;
      previewState.showDebugBadges = true;
    },

    // Called once when preview turns OFF
    onDisable(previewState: DashboardPreviewState) {
      previewState.showDraftOrders = false;
      previewState.showDraftProducts = false;
      previewState.showDebugBadges = false;
    },
  });

  // Fine-grained toggle helpers
  const toggleDraftOrders = () => {
    if (state.value) state.value.showDraftOrders = !state.value.showDraftOrders;
  };

  const toggleDraftProducts = () => {
    if (state.value)
      state.value.showDraftProducts = !state.value.showDraftProducts;
  };

  // Kick off preview manually (e.g. from a button, not just URL query)
  const router = useRouter();
  const enterPreview = (token: string) => {
    router.push({ query: { ...useRoute().query, preview: token } });
  };
  const exitPreview = () => {
    const query = { ...useRoute().query };
    delete query.preview;
    router.push({ query });
  };

  return {
    enabled,
    state,
    toggleDraftOrders,
    toggleDraftProducts,
    enterPreview,
    exitPreview,
  };
};
