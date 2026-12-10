import client from "./client";

export interface UpdatePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
  logout_other_devices?: boolean;
}

export interface SessionRevocationResponse {
  message: string;
  data: {
    revoked_sessions: number;
  };
}

export const securityApi = {
  async updatePassword(
    payload: UpdatePasswordPayload,
  ): Promise<SessionRevocationResponse> {
    const response = await client.patch<SessionRevocationResponse>(
      "/password",
      payload,
    );
    return response.data;
  },

  async logoutOtherDevices(): Promise<SessionRevocationResponse> {
    const response = await client.post<SessionRevocationResponse>(
      "/logout-other-devices",
    );
    return response.data;
  },
};
