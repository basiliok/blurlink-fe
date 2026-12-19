import { z } from 'zod';
import { MAX_LINK_NAME_LENGTH, MAX_LINK_URL_LENGTH } from '../../../constants';

export const bulkSimpleLinkItemSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, { message: 'Name is required' })
        .max(MAX_LINK_NAME_LENGTH, { message: `Name must be ${MAX_LINK_NAME_LENGTH} characters or less` }),
    url: z
        .url({ protocol: /^(?!javascript$|data$)/i, message: 'Invalid URL format' })
        .max(MAX_LINK_URL_LENGTH, { message: `URL must be ${MAX_LINK_URL_LENGTH} characters or less` }),
});
