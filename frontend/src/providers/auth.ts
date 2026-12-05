import type { AuthProvider } from "@refinedev/core";
import type { SignUpPayload } from "@/types";
import { authClient } from "@/lib/auth-client";

async function getIdentity() {
  const { data } = await authClient.getSession();
  return data?.user ?? null;
}

export const authProvider: AuthProvider = {
  register: async ({ email, password, name, role, image, imageCldPubId }: SignUpPayload) => {
    const { error } = await authClient.signUp.email({
      email, password, name, role, image, imageCldPubId,
    });
    if (error) return { success: false, error: { name: "Registration failed", message: error.message ?? "Try again." } };
    return { success: true, redirectTo: "/" };
  },
  login: async ({ email, password, rememberMe }) => {
    const { error } = await authClient.signIn.email({ email, password, rememberMe });
    if (error) return { success: false, error: { name: "Login failed", message: error.message ?? "Try again." } };
    return { success: true, redirectTo: "/" };
  },
  logout: async () => {
    const { error } = await authClient.signOut();
    if (error) return { success: false, error: { name: "Logout failed", message: error.message ?? "Try again." } };
    window.location.replace("/login");
    return { success: true };
  },
  check: async () => (await getIdentity())
    ? { authenticated: true }
    : { authenticated: false, redirectTo: "/login" },
  onError: async (error) => {
    if (error.statusCode === 401) return { redirectTo: "/login" };
    return { error };
  },
  getPermissions: async () => {
    const user = await getIdentity();
    return user ? { role: user.role } : null;
  },
  getIdentity,
};
