import { describe, expect, it } from 'vitest';
import { clientInputSchema, clientListQuerySchema } from '../src/schemas/client.schema';
import { projectInputSchema } from '../src/schemas/project.schema';
import { registerSchema } from '../src/schemas/auth.schema';

describe('clientInputSchema', () => {
  it('trims fields, lowercases the email and stores empty optional fields as null', () => {
    const result = clientInputSchema.parse({
      name: '  Maria Papadopoulou  ',
      email: '  Maria@Example.COM ',
      phone: '',
      company: '   ',
    });

    expect(result).toEqual({
      name: 'Maria Papadopoulou',
      email: 'maria@example.com',
      phone: null,
      company: null,
      status: 'LEAD',
      notes: null,
    });
  });

  it('rejects an invalid email', () => {
    const result = clientInputSchema.safeParse({ name: 'Maria', email: 'not-an-email' });
    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.email).toBeDefined();
  });

  it('rejects an unknown status', () => {
    const result = clientInputSchema.safeParse({ name: 'Maria', email: 'maria@example.com', status: 'VIP' });
    expect(result.success).toBe(false);
  });
});

describe('clientListQuerySchema', () => {
  it('applies defaults when the query is empty', () => {
    expect(clientListQuerySchema.parse({})).toEqual({
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      order: 'desc',
    });
  });

  it('turns query-string values into numbers and ignores empty filters', () => {
    const result = clientListQuerySchema.parse({ page: '3', limit: '25', status: '', search: '' });
    expect(result.page).toBe(3);
    expect(result.limit).toBe(25);
    expect(result.status).toBeUndefined();
    expect(result.search).toBeUndefined();
  });

  it('caps the page size at 100', () => {
    expect(clientListQuerySchema.safeParse({ limit: '500' }).success).toBe(false);
  });
});

describe('projectInputSchema', () => {
  it('accepts form strings and converts budget and deadline', () => {
    const result = projectInputSchema.parse({
      title: 'Website redesign',
      budget: '2500',
      deadline: '2026-12-20',
    });

    expect(result.budget).toBe(2500);
    expect(result.deadline).toEqual(new Date('2026-12-20'));
    expect(result.status).toBe('PLANNED');
    expect(result.description).toBeNull();
  });

  it('treats empty budget and deadline as "not set"', () => {
    const result = projectInputSchema.parse({ title: 'SEO audit', budget: '', deadline: '' });
    expect(result.budget).toBeNull();
    expect(result.deadline).toBeNull();
  });

  it('rejects a negative or non-numeric budget and an invalid date', () => {
    expect(projectInputSchema.safeParse({ title: 'SEO audit', budget: '-5' }).success).toBe(false);
    expect(projectInputSchema.safeParse({ title: 'SEO audit', budget: 'abc' }).success).toBe(false);
    expect(projectInputSchema.safeParse({ title: 'SEO audit', deadline: 'not-a-date' }).success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('requires a password of at least 8 characters', () => {
    const result = registerSchema.safeParse({ name: 'Maria', email: 'maria@example.com', password: 'short' });
    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.password?.[0]).toMatch(/at least 8/);
  });
});
