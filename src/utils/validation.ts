import { z } from 'zod';

export const requiredString = (message: string) => z.string().trim().min(1, message);

export const positiveNumber = (message: string) => z.coerce.number().positive(message);
