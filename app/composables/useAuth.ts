import type { EmailPasswordInput } from "~~/shared/schemas";
import { API_ENDPOINTS, MESSAGES, ROUTES } from "~/constants";

export const useAuth = () => {
  const {
    loggedIn,
    user,
    fetch: refreshSession,
    clear: clearSession,
  } = useUserSession();
  const { success, error } = useToast();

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
      await navigateTo("/dashboard");
      success({ message: MESSAGES.SUCCESS("Login") });
    } catch (e) {
      console.error("Login error:", e);
      error({ message: JSON.stringify(e) });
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
      await navigateTo(ROUTES.AUTH.LOGIN);
      success({ message: MESSAGES.SUCCESS("Registration") });
    } catch (e) {
      console.error("Login error:", e);
      error({ message: JSON.stringify(e) });
    }
  };

  const logout = async () => {
    try {
      await $fetch(API_ENDPOINTS.LOGOUT, { method: "POST" });
      await clearSession();
      await navigateTo(ROUTES.AUTH.LOGIN);
      success({ message: MESSAGES.SUCCESS("Logout") });
    } catch (e) {
      console.error("Login error:", e);
      error({ message: JSON.stringify(e) });
    }
  };

  return { user, refreshSession, login, register, logout, loggedIn };
};
