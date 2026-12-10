import client from "./client";

export type OtpChannel = "email" | "sms";
export type OtpPurpose = "register";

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
};
