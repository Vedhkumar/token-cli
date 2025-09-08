//  Connection to the wallet which is present in the id.json file of solana cli
// We need only the rpc and the private key form the solana cli
import { existsSync, readFileSync } from "fs";
import { join } from "path";
import os from "os";
import { Connection, Keypair } from "@solana/web3.js";

type KeySuccessStatus = {
  key: any;
  success: true;
};

type KeyFailureStatus = {
  error: string;
  success: false;
};

type KeyStatus = KeySuccessStatus | KeyFailureStatus;

type RpcSuccessStatus = {
  rpc: string;
  success: true;
};

type RpcFailureStatus = {
  error: string;
  success: false;
};

type RpcStatus = RpcSuccessStatus | RpcFailureStatus;

type ConnectRpcSuccessStatus = {
  success: true;
  connection: Connection;
};

type ConnectRpcFailureStatus = {
  success: false;
  error: string;
};

type ConnectRpcStatus = ConnectRpcSuccessStatus | ConnectRpcFailureStatus;

type GetWalletSuccessStatus = {
  wallet: Keypair;
  success: true;
};

type GetWalletFailureStatus = {
  error: string;
  success: false;
};

type GetWalletStatus = GetWalletFailureStatus | GetWalletSuccessStatus;

const homeDir = os.homedir();

function getKeypair(): KeyStatus {
  const relativePath = ".config/solana/id.json";
  const abosolutePath = join(homeDir, relativePath);
  try {
    if (existsSync(abosolutePath)) {
      const privateKey = JSON.parse(readFileSync(abosolutePath, "utf-8"));
      return {
        key: privateKey,
        success: true,
      };
    } else {
      return {
        success: false,
        error: `The file path does not exits: ${abosolutePath}`,
      };
    }
  } catch (error) {
    return {
      success: false,
      error: "Error in reading the private key",
    };
  }
}

function getRpc(): RpcStatus {
  const relativePath = ".config/solana/cli/config.yml";
  const abosolutePath = join(homeDir, relativePath);
  try {
    if (existsSync(abosolutePath)) {
      const configYml = readFileSync(abosolutePath, "utf-8");
      const match = configYml.match(/json_rpc_url:\s*(.*)/);

      if (match && match[1]) {
        const rpcUrl = match[1].trim();
        return {
          rpc: rpcUrl,
          success: true,
        };
      } else {
        return { success: false, error: "RPC URL not found" };
      }
    } else {
      return {
        success: false,
        error: `The file path does not exits: ${abosolutePath}`,
      };
    }
  } catch (error) {
    return {
      success: false,
      error: "Error occured while reading the file",
    };
  }
}

export function connectRpc(): ConnectRpcStatus {
  const rpc = getRpc();
  if (rpc.success) {
    const connection = new Connection(rpc.rpc);
    return {
      connection: connection,
      success: true,
    };
  } else {
    return {
      success: false,
      error: rpc.error,
    };
  }
}

export function getWallet(): GetWalletStatus {
  const privateKey = getKeypair();
  if (privateKey.success) {
    const kp = Keypair.fromSecretKey(new Uint8Array(privateKey.key));
    return {
      success: true,
      wallet: kp,
    };
  } else {
    return {
      error: privateKey.error,
      success: false,
    };
  }
}
