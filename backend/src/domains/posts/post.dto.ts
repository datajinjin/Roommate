import { z } from 'zod';
export const CreatePostDto = z.object({
  title: z.string().min(5).max(100),
  description: z.string().min(10).max(2000),
  location: z.string().min(2),
  district: z.string().min(2),
  roomType: z.enum(['ONEROOM', 'TWOROOM', 'OFFICETEL', 'APARTMENT', 'SHARE']),
  rent: z.number().int().min(0),
  deposit: z.number().int().min(0),
  moveInDate: z.string().optional().nullable(),
  preferGender: z.enum(['MALE', 'FEMALE', 'ANY']).default('ANY'),
  tagNames: z.array(z.string()).max(8).default([]),
});
export const UpdatePostDto = CreatePostDto.partial();
export type CreatePostDtoType = z.infer<typeof CreatePostDto>;
export type UpdatePostDtoType = z.infer<typeof UpdatePostDto>;
