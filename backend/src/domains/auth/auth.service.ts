import bcrypt from 'bcrypt';
import { prisma } from '../../lib/prisma';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../lib/jwt';
import { ApiError } from '../../utils/ApiError';
import type { RegisterDtoType, LoginDtoType } from './auth.dto';

export class AuthService {
  async register(dto: RegisterDtoType) {
    if (await prisma.user.findUnique({ where: { email: dto.email } }))
      throw ApiError.conflict('이미 사용 중인 이메일입니다.');
    const user = await prisma.user.create({
      data: { email: dto.email, password: await bcrypt.hash(dto.password, 10), name: dto.name },
      select: { id: true, email: true, name: true, createdAt: true },
    });
    const payload = { userId: user.id, email: user.email };
    return { user, accessToken: generateAccessToken(payload), refreshToken: generateRefreshToken(payload) };
  }

  async login(dto: LoginDtoType) {
    const user = await prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !(await bcrypt.compare(dto.password, user.password)))
      throw ApiError.unauthorized('이메일 또는 비밀번호가 올바르지 않습니다.');
    const { password: _, ...safe } = user;
    const payload = { userId: user.id, email: user.email };
    return { user: safe, accessToken: generateAccessToken(payload), refreshToken: generateRefreshToken(payload) };
  }

  async refresh(token: string) {
    if (!token) throw ApiError.unauthorized();
    try {
      const p = verifyRefreshToken(token);
      const user = await prisma.user.findUnique({ where: { id: p.userId } });
      if (!user) throw ApiError.unauthorized();
      return { accessToken: generateAccessToken({ userId: user.id, email: user.email }) };
    } catch { throw ApiError.unauthorized('유효하지 않은 리프레시 토큰입니다.'); }
  }
}

export const authService = new AuthService();
