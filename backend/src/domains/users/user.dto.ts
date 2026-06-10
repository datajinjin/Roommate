import { z } from 'zod';
export const UpdateProfileDto = z.object({
  name: z.string().min(2).max(20).optional(),
  age: z.number().int().min(18).max(100).optional().nullable(),
  gender: z.enum(['MALE', 'FEMALE', 'ANY']).optional().nullable(),
  bio: z.string().max(300).optional().nullable(),
  job: z.string().max(50).optional().nullable(),
  location: z.string().max(100).optional().nullable(),
  mbti: z.string().max(4).optional().nullable(),
  sleepTime: z.string().optional().nullable(),
  smoking: z.boolean().optional(),
  drinking: z.string().optional().nullable(),
  petAllowed: z.boolean().optional(),
  cleanLevel: z.number().int().min(1).max(5).optional().nullable(),
  instagramUrl: z.string().url().optional().nullable().or(z.literal('')),
});
export type UpdateProfileDtoType = z.infer<typeof UpdateProfileDto>;
