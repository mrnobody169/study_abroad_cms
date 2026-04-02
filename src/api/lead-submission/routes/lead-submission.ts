/**
 * lead-submission router
 *
 * Custom routes with rate limiting on the public create endpoint
 * to prevent spam form submissions.
 */
import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::lead-submission.lead-submission', {
    config: {
        create: {
            middlewares: [
                // Custom rate limiter: max 10 submissions per minute per IP
                'api::lead-submission.rate-limit',
            ],
        },
    },
});
