import { z } from 'zod';

export const projectStatusSchema = z.enum(['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']);

const isBlank = (value: unknown) => value === '' || value === null || value === undefined;

/** Used for both create (POST) and full update (PUT). */
export const projectInputSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(150),
  description: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((value) => (value ? value : null)),
  status: projectStatusSchema.default('PLANNED'),
  // Accepts a number or a numeric string from a form; empty means "no budget"
  budget: z.preprocess(
    (value) => (isBlank(value) ? null : Number(value)),
    z
      .number({ invalid_type_error: 'Budget must be a number' })
      .nonnegative('Budget cannot be negative')
      .max(10_000_000, 'Budget is too large')
      .nullable(),
  ),
  // Accepts "YYYY-MM-DD" or an ISO date; empty means "no deadline"
  deadline: z.preprocess(
    (value) => (isBlank(value) ? null : new Date(String(value))),
    z.date({ invalid_type_error: 'Invalid date' }).nullable(),
  ),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;
