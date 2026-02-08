import type { EmailPasswordInput } from "~~/shared/schemas";
import { API_ENDPOINTS, MESSAGES, ROUTES, ERROR_MESSAGES } from "~/constants";

export const useAuth = () => {
  const {
    loggedIn,
    user,
    fetch: refreshSession,
    clear: clearSession,
  } = useUserSession();
  const { success, error } = useToast();
  const { redirectAfterLogin } = useAuthRedirect();
  const { navigateTo: safeNavigateTo } = useSafeNavigation();

  const login = async (
    email: EmailPasswordInput["email"],
    password: EmailPasswordInput["password"],
  ) => {
    try {
      await $fetch(API_ENDPOINTS.LOGIN, {
        method: "POST",
        body: { email, password },
      });
      await refreshSession();
      success({ message: MESSAGES.SUCCESS("Login") });
      await redirectAfterLogin();
    } catch (e) {
      console.error("Login error:", e);
      error({ message: ERROR_MESSAGES.LOGIN_FAILED });
    }
  };

  const register = async (
    email: EmailPasswordInput["email"],
    password: EmailPasswordInput["password"],
  ) => {
    try {
      await $fetch(API_ENDPOINTS.REGISTER, {
        method: "POST",
        body: { email, password },
      });
      await refreshSession();
      success({ message: MESSAGES.SUCCESS("Registration") });
      await safeNavigateTo(ROUTES.AUTH.LOGIN);
    } catch (e) {
      console.error("Login error:", e);
      error({ message: ERROR_MESSAGES.REGISTRATION_FAILED });
    }
  };

  const logout = async () => {
    try {
      await $fetch(API_ENDPOINTS.LOGOUT, { method: "POST" });
      await clearSession();
      success({ message: MESSAGES.SUCCESS("Logout") });
      await safeNavigateTo(ROUTES.AUTH.LOGIN);
    } catch (e) {
      console.error("Login error:", e);
      error({ message: ERROR_MESSAGES.LOGOUT_FAILED });
    }
  };

  return { user, refreshSession, login, register, logout, loggedIn };
};
