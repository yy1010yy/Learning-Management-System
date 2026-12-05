import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { BACKEND_BASE_URL } from "../constants";

export const authClient = createAuthClient({
  baseURL: BACKEND_BASE_URL.replace(/\/$/, "") + "/auth",
  plugins: [inferAdditionalFields({
    user: {
      role: { type: ["student", "teacher", "admin"], required: false },
      imageCldPubId: { type: "string", required: false },
    },
  })],
});
