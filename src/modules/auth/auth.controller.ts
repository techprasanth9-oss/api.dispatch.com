import type { Context } from 'hono';
import * as authService from './auth.service.js';
import { success } from '@/utils/response.js';
import { AppError } from '@/utils/appError.js';
import { ERR } from '@/constants/errors.js';
import { MSG } from '@/constants/messages.js';
import type { AppEnv } from '@/types/context.js';
import type { SendOtpInput, VerifyOtpInput, RegisterInput, RefreshInput, UpdateMeInput } from './auth.schema.js';

export async function handleSendOtp(c: Context) {
  const { email } = c.req.valid('json' as never) as SendOtpInput;
  const result = await authService.sendOtp(email);
  return c.json(success(result, MSG.AUTH.OTP_SENT), 200);
}

export async function handleVerifyOtp(c: Context) {
  const { email, code } = c.req.valid('json' as never) as VerifyOtpInput;
  console.log({code})
  const result = await authService.verifyOtp(email, code);
  return c.json(success(result, MSG.AUTH.OTP_VERIFIED), 200);
}

export async function handleRegister(c: Context) {
  const { name, email, workspaceName } = c.req.valid('json' as never) as RegisterInput;
  const registrationToken = c.req.header('X-Registration-Token');

  if (!registrationToken) {
    throw AppError.badRequest(ERR.TOKEN_MISSING, 'X-Registration-Token header is required');
  }

  const result = await authService.register(registrationToken, name, email, workspaceName);
  return c.json(success(result, MSG.AUTH.REGISTERED), 201);
}

export async function handleRefresh(c: Context) {
  const { refreshToken } = c.req.valid('json' as never) as RefreshInput;
  const result = await authService.refreshTokens(refreshToken);
  return c.json(success(result, MSG.AUTH.TOKENS_REFRESHED), 200);
}

export async function handleLogout(c: Context) {
  const { refreshToken } = c.req.valid('json' as never) as RefreshInput;
  const result = await authService.logout(refreshToken);
  return c.json(success(result, MSG.AUTH.LOGGED_OUT), 200);
}

export async function handleGetMe(c: Context<AppEnv>) {
  const userId = c.get('userId');
  const result = await authService.getMe(userId);
  return c.json(success(result, MSG.AUTH.PROFILE_FETCHED), 200);
}

export async function handleUpdateMe(c: Context<AppEnv>) {
  const userId = c.get('userId');
  const data = c.req.valid('json' as never) as UpdateMeInput;
  const result = await authService.updateMe(userId, data);
  return c.json(success(result, MSG.AUTH.PROFILE_UPDATED), 200);
}
