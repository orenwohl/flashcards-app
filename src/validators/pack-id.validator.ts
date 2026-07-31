import { z } from 'zod';

/** Route params arrive as strings; coerce and require a positive integer. */
export const packIdSchema = z.coerce.number().int().positive();
