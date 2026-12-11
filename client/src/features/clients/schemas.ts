import { z } from 'zod';

export const clientFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Enter a valid email'),
  phone: z
    .string()
    .trim()
    .max(30, 'Phone is too long')
    .regex(/^[+\d\s()-]*$/, 'Only digits, spaces and + ( ) - are allowed'),
  company: z.string().trim().max(100, 'Company name is too long'),
  status: z.enum(['LEAD', 'ACTIVE', 'INACTIVE']),
  notes: z.string().trim().max(1000, 'Notes can be up to 1000 characters'),
});

export type ClientFormValues = z.infer<typeof clientFormSchema>;

export const emptyClientForm: ClientFormValues = {
  name: '',
  email: '',
  phone: '',
  company: '',
  status: 'LEAD',
  notes: '',
};
