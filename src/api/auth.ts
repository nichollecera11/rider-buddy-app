import client from "./client";

export type OtpChannel = "email" | "sms";
export type OtpPurpose = "register" | "reset_password";

export interface SendAuthOtpResponse {
  channel: OtpChannel;
  identifier: string;
  expires_in_seconds: number;
  resend_after_seconds: number;
  debug_otp?: string;
}

export interface VerifyAuthOtpResponse {
  channel: OtpChannel;
  identifier: string;
  verification_token: string;
  expires_in_seconds: number;
}

export interface ResetPasswordResponse {
  status: string;
  message: string;
}

export const authApi = {
  async sendOtp(
    channel: OtpChannel,
    identifier: string,
    purpose: OtpPurpose = "register",
  ): Promise<SendAuthOtpResponse> {
    const response = await client.post("/auth/otp/send", {
      channel,
      identifier,
      purpose,
    });
    return response.data.data;
  },

  async verifyOtp(
    channel: OtpChannel,
    identifier: string,
    otp: string,
    purpose: OtpPurpose = "register",
  ): Promise<VerifyAuthOtpResponse> {
    const response = await client.post("/auth/otp/verify", {
      channel,
      identifier,
      otp,
      purpose,
    });
    return response.data.data;
  },

  async resetPassword(
    email: string,
    password: string,
    passwordConfirmation: string,
    resetToken: string,
  ): Promise<ResetPasswordResponse> {
    const response = await client.post("/auth/password/reset", {
      email,
      password,
      password_confirmation: passwordConfirmation,
      reset_token: resetToken,
    });
    return response.data;
  },
};
