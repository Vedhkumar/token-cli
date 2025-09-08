import { getOrCreateAssociatedTokenAccount, mintTo } from "@solana/spl-token";
import { connectRpc, getWallet } from "../config/solana";
import { PublicKey } from "@solana/web3.js";

type AirdropType = {
  mint: PublicKey;
  to: PublicKey;
  amount: number;
};

type AirdropStatus =
  | {
      success: true;
      tx: string;
    }
  | {
      success: false;
      error: string;
    };

export async function airdrop({
  mint,
  to,
  amount,
}: AirdropType): Promise<AirdropStatus> {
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
    const toAta = await getOrCreateAssociatedTokenAccount(
      connectionStatus.connection,
      kpStatus.wallet,
      mint,
      to
    );
    const res = await mintTo(
      connectionStatus.connection,
      kpStatus.wallet,
      mint,
      toAta.address,
      kpStatus.wallet,
      amount
    );
    return {
      success: true,
      tx: res,
    };
  } catch (error: any) {
    return {
      success: false,
      error: `Failed to Airdrop: ${error.message}`,
    };
  }
}
