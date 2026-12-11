import { z } from 'zod';

export const clientStatusSchema = z.enum(['LEAD', 'ACTIVE', 'INACTIVE']);

/** Optional text field: empty strings are stored as null. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value ? value : null));

/** Used for both create (POST) and full update (PUT). */
export const clientInputSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  phone: optionalText(30),
  company: optionalText(100),
  status: clientStatusSchema.default('LEAD'),
  notes: optionalText(1000),
});

const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value);

export const clientListQuerySchema = z.object({
  search: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
  status: z.preprocess(emptyToUndefined, clientStatusSchema.optional()),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sortBy: z.enum(['name', 'company', 'createdAt']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export type ClientInput = z.infer<typeof clientInputSchema>;
export type ClientListQuery = z.infer<typeof clientListQuerySchema>;
