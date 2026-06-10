import { z } from 'zod';
export const ApplyDto = z.object({ message: z.string().max(500).optional() });
export type ApplyDtoType = z.infer<typeof ApplyDto>;
