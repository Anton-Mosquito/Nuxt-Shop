/**
 * Centralized global error handler for the application.
 * Used by router error plugin and error boundary retry logic.
 */
export function useGlobalErrorHandler() {
  const router = useRouter();
  const toast = useToast();
  const nuxtApp = useNuxtApp();

  /**
   * Handles any global error by logging, reloading, and optionally reporting to external services.
   * @param error - The error that occurred (can be Error, string, or unknown)
   * @param context - Optional context about where the error originated
   * @param options - Additional options for error handling
   */
  function handleGlobalError(
    error?: unknown,
    context?: string,
    options?: {
      preventReload?: boolean;
      reloadDelay?: number;
      showToast?: boolean;
    },
  ) {
    const {
      preventReload = false,
      reloadDelay = 1500,
      showToast = true,
    } = options || {};
    if (context) {
      console.error(`[${context}] Global error:`, error);
    } else {
      console.error("Global error:", error);
    }

    if (showToast) {
      const reloadMessage = preventReload ? "" : " The page will be reloaded.";
      const errorMessage = getErrorMessage(error);
      toast.error({ message: `${errorMessage}${reloadMessage}` });
    }

    if (!preventReload) {
      setTimeout(() => {
        router.go(0);
      }, reloadDelay);
    }

    if (import.meta.client && error) {
      const serialized = serializeError(error);

      nuxtApp.callHook("app:error", error);

      if (error instanceof Error) {
        // Example: Sentry.captureException(error, { tags: { context } })
        void serialized;
      } else {
        // Example: Sentry.captureMessage(serialized, { level: 'error', tags: { context } })
        void serialized;
      }
    }
  }

  function setupErrorListener() {
    nuxtApp.hook("vue:error", (error, instance, info) => {
      console.error("Vue error caught:", { error, info });
      handleGlobalError(error, `Vue Error: ${info}`, { preventReload: true });
    });
  }

  return {
    handleGlobalError,
    setupErrorListener,
  };
}
