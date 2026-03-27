import type { NavItem } from "~/types";
import type { RouteLocationRaw } from "vue-router";

export function useNavigationHelpers(openDropdowns: ReadonlySet<string>) {
  const route = useRoute();

  const isDropdownOpen = (label: string) => openDropdowns.has(label);

  const isParentActive = (item: NavItem) => {
    if (!item.children) return false;
    return item.children.some((child) => route.path === child.to);
  };

  return {
    isDropdownOpen,
    isParentActive,
  };
}

export const useSafeNavigation = () => {
  const router = useRouter();
  const { error: showError } = useToast();

  const navigateTo = async (
    to: RouteLocationRaw,
    options?: {
      replace?: boolean;
    },
  ) => {
    try {
      if (options?.replace) {
        await router.replace(to);
      } else {
        await router.push(to);
      }
    } catch (err) {
      console.error("Navigation error:", err);
      showError({ message: "Navigation failed. Please try again." });
    }
  };

  const goBack = (fallback: RouteLocationRaw = "/") => {
    if (window.history.length > 2) {
      router.back();
    } else {
      router.push(fallback);
    }
  };

  return {
    navigateTo,
    goBack,
  };
};

export const useQueryUpdates = () => {
  const router = useRouter();
  const route = useRoute();

  const updateQuery = (
    updates: Record<string, string | number | boolean | undefined>,
    options?: {
      replace?: boolean;
      removeEmpty?: boolean;
    },
  ) => {
    const { replace = true, removeEmpty = true } = options ?? {};

    const newQuery = { ...route.query };

    for (const [key, value] of Object.entries(updates)) {
      if (value === undefined || (removeEmpty && value === "")) {
        const filteredEntries = Object.entries(newQuery).filter(
          ([k]) => k !== key,
        );
        Object.assign(newQuery, Object.fromEntries(filteredEntries));
      } else {
        newQuery[key] = String(value);
      }
    }

    const method = replace ? router.replace : router.push;
    return method({ query: newQuery });
  };

  const removeQuery = (...keys: string[]) => {
    const newQuery = Object.fromEntries(
      Object.entries(route.query).filter(([key]) => !keys.includes(key)),
    );
    return router.replace({ query: newQuery });
  };

  const clearQuery = () => {
    return router.replace({ query: {} });
  };

  return {
    updateQuery,
    removeQuery,
    clearQuery,
  };
};
