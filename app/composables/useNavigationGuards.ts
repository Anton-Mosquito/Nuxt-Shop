export const useRoleGuard = (_requiredRole: "user" | "admin") => {
  const { loggedIn } = useUserSession();
  const { navigateTo: safeNavigateTo } = useSafeNavigation();

  //TODO: Add role field to User type when implementing user roles
  const canAccess = computed(() => {
    if (!loggedIn.value) return false;

    // const userRole = (user.value)?.role ?? 'user';

    // if (requiredRole === 'admin') {
    //   return userRole === 'admin';
    // }

    return true;
  });

  const redirectIfUnauthorized = (fallback = "/auth/login") => {
    if (!canAccess.value) {
      return safeNavigateTo(fallback);
    }
  };

  return {
    canAccess,
    redirectIfUnauthorized,
  };
};

export const useAuthRedirect = () => {
  const { loggedIn } = useUserSession();
  const route = useRoute();
  const redirectQuery = useRouteQuery("redirect", "");
  const { navigateTo: safeNavigateTo } = useSafeNavigation();

  const redirectIfAuthenticated = (to = "/dashboard") => {
    if (loggedIn.value) {
      return safeNavigateTo(to);
    }
  };

  const redirectIfNotAuthenticated = (to = "/auth/login") => {
    if (!loggedIn.value) {
      const intended = route.fullPath;
      return safeNavigateTo({
        path: to,
        query: { redirect: intended },
      });
    }
  };

  const redirectAfterLogin = () => {
    return safeNavigateTo(redirectQuery.value || "/dashboard");
  };

  return {
    redirectIfAuthenticated,
    redirectIfNotAuthenticated,
    redirectAfterLogin,
  };
};

export const useNavigationConfirmation = (hasUnsavedChanges: Ref<boolean>) => {
  const router = useRouter();

  onMounted(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges.value) {
        e.preventDefault();
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    onUnmounted(() => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    });
  });

  const confirmNavigation = async (to: string) => {
    if (hasUnsavedChanges.value) {
      const confirmed = confirm(
        "You have unsaved changes. Do you want to leave?",
      );
      if (!confirmed) return false;
    }

    await router.push(to);
    return true;
  };

  return {
    confirmNavigation,
  };
};

export const useScrollRestoration = () => {
  const router = useRouter();
  const savedPositions = new Map<string, number>();

  const saveScrollPosition = () => {
    const route = useRoute();
    savedPositions.set(route.fullPath, window.scrollY);
  };

  const restoreScrollPosition = () => {
    const route = useRoute();
    const savedY = savedPositions.get(route.fullPath);

    if (savedY !== undefined) {
      nextTick(() => {
        window.scrollTo({ top: savedY, behavior: "smooth" });
      });
    }
  };

  onMounted(() => {
    router.beforeEach((_to, _from) => {
      saveScrollPosition();
    });

    router.afterEach(() => {
      restoreScrollPosition();
    });
  });

  return {
    saveScrollPosition,
    restoreScrollPosition,
  };
};
