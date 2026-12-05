import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../db/index.js"; // your drizzle instance
import * as schema from '../db/schema/auth.js';

export const auth = betterAuth({
    secret: process.env.BETTER_AUTH_SECRET!,
    baseURL: process.env.BETTER_AUTH_URL ?? (process.env.NODE_ENV === 'production' ? undefined : 'http://localhost:8000'),
    trustedOrigins: [process.env.FRONTEND_URL!],
    database: drizzleAdapter(db, {
        provider: "pg", // or "mysql", "sqlite"
        schema,
    }),
    emailAndPassword: {
        enabled: true,
    },
    hooks: {
        before: createAuthMiddleware(async (ctx) => {
            const role = ctx.body?.role;
            if (ctx.path === '/sign-up/email' && role !== undefined && role !== 'student' && role !== 'teacher') {
                throw new APIError('BAD_REQUEST', { message: 'Choose a student or teacher account.' });
            }
            if (ctx.path === '/update-user' && role !== undefined) {
                throw new APIError('FORBIDDEN', { message: 'Your account role cannot be changed here.' });
            }
        }),
    },
    user: {
        additionalFields: {
            role: {
                type: 'string', required: true, defaultValue: 'student', input: true,
            },
            imageCldPubId: {
                type: 'string', required: false, input: true
            }
        }
    }
});
