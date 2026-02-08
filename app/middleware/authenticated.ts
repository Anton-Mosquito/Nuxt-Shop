import { ROUTES } from "~/constants";

export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn } = useUserSession();
  const { navigateTo: safeNavigateTo } = useSafeNavigation();

  if (
    !loggedIn.value &&
    !to.path.startsWith(ROUTES.AUTH.LOGIN) &&
    !to.path.startsWith(ROUTES.AUTH.REGISTER)
  ) {
    return safeNavigateTo({
      path: ROUTES.AUTH.LOGIN,
      query: { redirect: to.fullPath },
    });
  }
});
