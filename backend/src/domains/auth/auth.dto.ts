import { z } from 'zod';
export const RegisterDto = z.object({
  email: z.string().email('유효한 이메일을 입력해주세요.'),
  password: z.string().min(8, '비밀번호는 8자 이상이어야 합니다.'),
  name: z.string().min(2, '이름은 2자 이상이어야 합니다.'),
});
export const LoginDto = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export type RegisterDtoType = z.infer<typeof RegisterDto>;
export type LoginDtoType    = z.infer<typeof LoginDto>;
