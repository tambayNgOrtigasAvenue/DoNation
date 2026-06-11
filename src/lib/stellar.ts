import { StrKey } from "@stellar/stellar-sdk";

export interface PaymentParams {
  destination: string;
  amount?: string;
  assetCode?: string;
  assetIssuer?: string;
  memo?: string;
  memoType?: "MEMO_TEXT" | "MEMO_ID" | "MEMO_HASH" | "MEMO_RETURN";
  senderPhone?: string;
  receiverPhone?: string;
}

export function isValidStellarAddress(address: string): boolean {
  return StrKey.isValidEd25519PublicKey(address);
}

export function generateSep7PayUri(params: PaymentParams): string {
  const { destination, amount, assetCode, assetIssuer, memo, memoType } = params;

  if (!destination) return "";

  const baseUrl = "web+stellar:pay";
  const queryParams = new URLSearchParams();

  queryParams.set("destination", destination);

  if (amount) {
    queryParams.set("amount", amount);
  }

  if (assetCode && assetCode !== "XLM") {
    queryParams.set("asset_code", assetCode);
    if (assetIssuer) {
      queryParams.set("asset_issuer", assetIssuer);
    }
  }

  if (memo) {
    queryParams.set("memo", memo);
    if (memoType) {
      queryParams.set("memo_type", memoType);
    }
  }

  return `${baseUrl}?${queryParams.toString()}`;
}
