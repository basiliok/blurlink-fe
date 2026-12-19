import { describe, it, expect } from 'vitest';
import { bulkSimpleLinkItemSchema } from './CreateLinkModal.schema';

describe('bulkSimpleLinkItemSchema', () => {
    it.each(['https://github.com', 'http://github.com', 'mailto:kevin@example.com'])('accepts %s as url', (url) => {
        const result = bulkSimpleLinkItemSchema.safeParse({ name: 'GitHub', url });

        expect(result.success).toBe(true);
    });

    it.each(['javascript:alert(1)', 'JAVASCRIPT:alert(1)', 'data:text/html,hi', 'github.com'])(
        'rejects %s as url',
        (url) => {
            const result = bulkSimpleLinkItemSchema.safeParse({ name: 'GitHub', url });

            expect(result.error?.issues[0].message).toBe('Invalid URL format');
        },
    );

    it('fails when the name is empty', () => {
        const result = bulkSimpleLinkItemSchema.safeParse({ name: '', url: 'https://github.com' });

        expect(result.error?.issues[0].message).toBe('Name is required');
    });

    it('fails when the name has more than 100 characters', () => {
        const result = bulkSimpleLinkItemSchema.safeParse({ name: 'a'.repeat(101), url: 'https://github.com' });

        expect(result.error?.issues[0].message).toBe('Name must be 100 characters or less');
    });

    it('fails when the url has more than 2048 characters', () => {
        const result = bulkSimpleLinkItemSchema.safeParse({
            name: 'GitHub',
            url: `https://github.com/${'a'.repeat(2048)}`,
        });

        expect(result.error?.issues[0].message).toBe('URL must be 2048 characters or less');
    });
});
