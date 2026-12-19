import { z } from 'zod';
import { MAX_CHAIN_NAME_LENGTH } from '../../constants';

export const createChainFormSchema = z.object({
    chainName: z
        .string()
        .trim()
        .min(1, { message: 'Name is required' })
        .max(MAX_CHAIN_NAME_LENGTH, { message: `Name must be ${MAX_CHAIN_NAME_LENGTH} characters or less` }),
});
