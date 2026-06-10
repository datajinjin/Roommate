import jwt from 'jsonwebtoken';
interface Payload { userId: string; email: string; }
export const generateAccessToken  = (p: Payload) => jwt.sign(p, process.env.JWT_ACCESS_SECRET!,  { expiresIn: '15m' });
export const generateRefreshToken = (p: Payload) => jwt.sign(p, process.env.JWT_REFRESH_SECRET!, { expiresIn: '7d'  });
export const verifyAccessToken    = (t: string)  => jwt.verify(t, process.env.JWT_ACCESS_SECRET!)  as Payload;
export const verifyRefreshToken   = (t: string)  => jwt.verify(t, process.env.JWT_REFRESH_SECRET!) as Payload;
