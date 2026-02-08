export const useAccessibilityAnnouncer = () => {
  const { set, polite, assertive } = useRouteAnnouncer();

  const announceSuccess = (message: string) => {
    polite(message);
  };

  const announceError = (message: string) => {
    assertive(message); 
  };

  const announceLoading = (message = "Loading...") => {
    polite(message);
  };

  const announcePageChange = (pageName: string) => {
    set(`Navigated to ${pageName}`, "polite");
  };

  const announceItemAdded = (itemName: string) => {
    polite(`${itemName} added to cart`);
  };

  const announceItemRemoved = (itemName: string) => {
    polite(`${itemName} removed from cart`);
  };

  const announceSearchResults = (count: number, query: string) => {
    polite(`Found ${count} results for "${query}"`);
  };

  const announceFilterApplied = (filterName: string) => {
    polite(`${filterName} filter applied`);
  };

  return {
    announceSuccess,
    announceError,
    announceLoading,
    announcePageChange,
    announceItemAdded,
    announceItemRemoved,
    announceSearchResults,
    announceFilterApplied,
  };
};


export const useLiveAnnouncer = () => {
  const announcements = ref<string[]>([]);

  const announce = (
    message: string,
    options?: {
      timeout?: number;
      priority?: "polite" | "assertive";
    },
  ) => {
    const { timeout = 3000, priority = "polite" } = options ?? {};

    announcements.value.push(message);

    setTimeout(() => {
      announcements.value = announcements.value.filter((m) => m !== message);
    }, timeout);

    const { polite, assertive } = useRouteAnnouncer();
    if (priority === "assertive") {
      assertive(message);
    } else {
      polite(message);
    }
  };

  return {
    announcements: readonly(announcements),
    announce,
  };
};
