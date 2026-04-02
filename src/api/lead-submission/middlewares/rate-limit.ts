/**
 * Custom rate-limiter middleware for lead-submission.
 *
 * Limits requests per IP to prevent spam form submissions.
 * Uses an in-memory store (resets on server restart).
 */

const requestCounts = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 10;  // max 10 per window

export default () => {
    return async (ctx, next) => {
        const ip = ctx.request.ip;
        const now = Date.now();

        const record = requestCounts.get(ip);

        if (!record || now > record.resetAt) {
            // New window
            requestCounts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
        } else if (record.count >= MAX_REQUESTS) {
            // Over limit
            ctx.status = 429;
            ctx.body = {
                error: {
                    status: 429,
                    name: 'TooManyRequestsError',
                    message: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau 1 phút.',
                },
            };
            return;
        } else {
            record.count++;
        }

        await next();
    };
};
