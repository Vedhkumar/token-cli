import { createMint } from "@solana/spl-token";
import { connectRpc, getWallet } from "../config/solana";

type CreateTokenType = {
  name: string;
  symbol: string;
  decimal?: number;
  uri?: string;
};

type CreateTokenStatus =
  | { token: string; success: true }
  | { error: string; success: false };

export async function createToken({
  name,
  symbol,
  decimal = 9,
}: CreateTokenType): Promise<CreateTokenStatus> {
  const connectionStatus = connectRpc();
  const kpStatus = getWallet();

  if (!connectionStatus.success) {
    return {
      success: false,
      error: connectionStatus.error,
    };
  }
  if (!kpStatus.success) {
    return {
      success: false,
      error: kpStatus.error,
    };
  }
  try {
    const token = await createMint(
      connectionStatus.connection,
      kpStatus.wallet,
      kpStatus.wallet.publicKey,
      kpStatus.wallet.publicKey,
      decimal
    );
    // createMetadataAccountV3("payer");
    return {
      success: true,
      token: token.toString(),
    };
  } catch (error: any) {
    return {
      success: false,
      error: `Failed to create token: ${error.message}`,
    };
  }
}
