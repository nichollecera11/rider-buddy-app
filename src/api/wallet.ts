import type {
    MechanicWalletResponse,
    SubmitTopupPayload,
    WalletTopupRequest,
} from "../types/wallet";
import client from "./client";

export const walletApi = {
  async getWallet(): Promise<MechanicWalletResponse> {
    const response = await client.get("/mechanic/wallet");
    return response.data.data;
  },

  async submitTopup(payload: SubmitTopupPayload): Promise<WalletTopupRequest> {
    const formData = new FormData();
    formData.append("amount", String(payload.amount));
    formData.append("gcash_reference_no", payload.gcash_reference_no.trim());
    formData.append("receipt_image", {
      uri: payload.receipt_image.uri,
      name: payload.receipt_image.name,
      type: payload.receipt_image.type,
    } as any);

    const response = await client.post("/mechanic/wallet/topup", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data.data;
  },
};
