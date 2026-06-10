export class ApiError extends Error {
  constructor(public statusCode: number, public code: string, message: string) {
    super(message); this.name = 'ApiError';
  }
  static badRequest(msg: string)           { return new ApiError(400, 'BAD_REQUEST', msg); }
  static unauthorized(msg = '인증이 필요합니다.') { return new ApiError(401, 'UNAUTHORIZED', msg); }
  static forbidden(msg = '권한이 없습니다.')     { return new ApiError(403, 'FORBIDDEN', msg); }
  static notFound(msg = '찾을 수 없습니다.')     { return new ApiError(404, 'NOT_FOUND', msg); }
  static conflict(msg: string)             { return new ApiError(409, 'CONFLICT', msg); }
}
