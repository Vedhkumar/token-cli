import { Command } from "commander";
import { createToken } from "./commands/createToken";
import { airdrop } from "./commands/airdrop";
import { PublicKey } from "@solana/web3.js";

const program = new Command();
program
  .name("solana-token-bot")
  .description("CLI tool for Solana token operations")
  .version("1.0.0");

// create token
program
  .command("create-token") // mgVuvQipHz78nHQx134AD61WQkdX2KnrnpC7HjadfyS
  .description("Create token")
  //   .requiredOption("-n, --name <name>", "specify name")
  //   .requiredOption("-s, --symbol <symbol>", "symbol")
  .option("-d, --decimal <decimal>", "desimal of token")
  .action(async (options) => {
    const res = await createToken({
      name: options.name,
      symbol: options.symbol,
      decimal: options.decimal,
    });
    if (res.success) {
      console.log("Token Mint", res.token);
    } else {
      console.log(res.error);
    }
  });

// Airdrop
program
  .command("airdrop")
  .description("Airdrop tokens")
  .requiredOption("-t, --to <to>", "Address of recipient")
  .requiredOption("-a, --amount <amount>", "Amount to airdrop")
  .requiredOption("-m, --mint <mint>", "Mint of the token")
  .action(async (options) => {
    if (options.amount == 0) {
      console.log("Amount should be greater than zero");
      return;
    }
    const to = new PublicKey(options.to);
    const mint = new PublicKey(options.mint);

    const res = await airdrop({
      amount: Number(options.amount),
      mint: mint,
      to: to,
    });

    if (res.success) {
      console.log("signature: ", res.tx);
    }
    if (!res.success) {
      console.log(res.error);
    }
  });

program
  .command("create-pool")
  .description("Create pool in Raydium")
  .action(() => {});

program.parse();
