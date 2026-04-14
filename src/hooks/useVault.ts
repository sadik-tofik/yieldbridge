"use client";
import { useReadContract, useWriteContract, useWaitForTransactionReceipt, useAccount, useBalance } from "wagmi";
import { parseUnits, maxUint256 } from "viem";
import { VAULT_ABI, ERC20_ABI, ATTESTATION_ABI, CONTRACTS } from "@/lib/wagmi";
import { rawToUsdt, rawToYbUsdt } from "@/lib/utils";
import { useState, useCallback } from "react";
import toast from "react-hot-toast";

// ── Vault stats ───────────────────────────────────────────────────
export function useVaultStats() {
  const { data: exchangeRate }   = useReadContract({ address: CONTRACTS.vault, abi: VAULT_ABI, functionName: "exchangeRate" });
  const { data: yieldBps }       = useReadContract({ address: CONTRACTS.vault, abi: VAULT_ABI, functionName: "yieldBps" });
  const { data: totalDeposited } = useReadContract({ address: CONTRACTS.vault, abi: VAULT_ABI, functionName: "totalDeposited" });
  const { data: depositCap }     = useReadContract({ address: CONTRACTS.vault, abi: VAULT_ABI, functionName: "depositCap" });

  const total    = totalDeposited ? rawToUsdt(totalDeposited as bigint) : 0;
  const cap      = depositCap     ? rawToUsdt(depositCap     as bigint) : 10_000_000;
  const yBps     = yieldBps       ? Number(yieldBps)                    : 490;
  const rate     = exchangeRate   ? Number(exchangeRate) / 1e18          : 1;

  return {
    totalDeposited:       total,
    apyPercent:           yBps / 100,
    yieldBps:             yBps,
    exchangeRate:         rate,
    depositCap:           cap,
    utilizationPercent:   cap > 0 ? (total / cap) * 100 : 0,
  };
}

// ── User position ─────────────────────────────────────────────────
export function useUserPosition() {
  const { address } = useAccount();

  const { data: ybBalance }    = useReadContract({ address: CONTRACTS.vault, abi: VAULT_ABI, functionName: "balanceOf", args: address ? [address] : undefined, query: { enabled: !!address } });
  const { data: usdtValue }    = useReadContract({ address: CONTRACTS.vault, abi: VAULT_ABI, functionName: "balanceInUsdt", args: address ? [address] : undefined, query: { enabled: !!address } });
  const { data: usdtBalance }  = useReadContract({ address: CONTRACTS.usdt,  abi: ERC20_ABI, functionName: "balanceOf", args: address ? [address] : undefined, query: { enabled: !!address } });

  const yb     = ybBalance  ? rawToYbUsdt(ybBalance  as bigint) : 0;
  const usdt   = usdtValue  ? rawToUsdt(usdtValue    as bigint) : 0;
  const wallet = usdtBalance ? rawToUsdt(usdtBalance as bigint) : 0;

  return {
    ybUsdtBalance:  yb,
    usdtValue:      usdt,
    walletUsdt:     wallet,
    yieldEarned:    Math.max(0, usdt - yb), // simplified
    hasPosition:    yb > 0,
  };
}

// ── Deposit ───────────────────────────────────────────────────────
export function useDeposit() {
  const { address } = useAccount();
  const [step, setStep]       = useState<"idle" | "approving" | "depositing" | "done">("idle");
  const [txHash, setTxHash]   = useState<`0x${string}` | undefined>();

  const { writeContractAsync } = useWriteContract();

  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address:      CONTRACTS.usdt,
    abi:          ERC20_ABI,
    functionName: "allowance",
    args:         address ? [address, CONTRACTS.vault] : undefined,
    query:        { enabled: !!address },
  });

  const deposit = useCallback(async (usdtAmount: number) => {
    if (!address) { toast.error("Connect your wallet first"); return; }

    const raw = parseUnits(usdtAmount.toString(), 6);

    try {
      // Step 1: approve if needed
      if (!allowance || (allowance as bigint) < raw) {
        setStep("approving");
        toast.loading("Approving USDT…", { id: "deposit" });
        const approveTx = await writeContractAsync({
          address:      CONTRACTS.usdt,
          abi:          ERC20_ABI,
          functionName: "approve",
          args:         [CONTRACTS.vault, maxUint256],
        });
        // Wait for approval confirmation
        setTxHash(approveTx);
        await refetchAllowance();
      }

      // Step 2: deposit
      setStep("depositing");
      toast.loading("Depositing USDT…", { id: "deposit" });
      const depositTx = await writeContractAsync({
        address:      CONTRACTS.vault,
        abi:          VAULT_ABI,
        functionName: "deposit",
        args:         [raw],
      });
      setTxHash(depositTx);
      setStep("done");
      toast.success("Deposit confirmed! You are now earning yield.", { id: "deposit" });
    } catch (err: unknown) {
      setStep("idle");
      const msg = err instanceof Error ? err.message : "Transaction failed";
      toast.error(msg.includes("user rejected") ? "Transaction cancelled" : "Deposit failed", { id: "deposit" });
    }
  }, [address, allowance, writeContractAsync, refetchAllowance]);

  return { deposit, step, txHash, reset: () => { setStep("idle"); setTxHash(undefined); } };
}

// ── Withdraw ──────────────────────────────────────────────────────
export function useWithdraw() {
  const { address } = useAccount();
  const [step, setStep]     = useState<"idle" | "withdrawing" | "done">("idle");
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { writeContractAsync } = useWriteContract();

  const withdraw = useCallback(async (ybUsdtAmount: number) => {
    if (!address) { toast.error("Connect wallet"); return; }
    const raw = parseUnits(ybUsdtAmount.toString(), 18);
    try {
      setStep("withdrawing");
      toast.loading("Processing withdrawal…", { id: "withdraw" });
      const tx = await writeContractAsync({
        address:      CONTRACTS.vault,
        abi:          VAULT_ABI,
        functionName: "withdraw",
        args:         [raw],
      });
      setTxHash(tx);
      setStep("done");
      toast.success("Withdrawal complete!", { id: "withdraw" });
    } catch (err: unknown) {
      setStep("idle");
      const msg = err instanceof Error ? err.message : "Transaction failed";
      toast.error(msg.includes("user rejected") ? "Cancelled" : "Withdrawal failed", { id: "withdraw" });
    }
  }, [address, writeContractAsync]);

  return { withdraw, step, txHash, reset: () => { setStep("idle"); setTxHash(undefined); } };
}

// ── Attestation ───────────────────────────────────────────────────
export function useAttestation() {
  const { data: count }   = useReadContract({ address: CONTRACTS.attestation, abi: ATTESTATION_ABI, functionName: "attestationCount" });
  const { data: latest }  = useReadContract({ address: CONTRACTS.attestation, abi: ATTESTATION_ABI, functionName: "latestAttestation" });
  const { data: ratio }   = useReadContract({ address: CONTRACTS.attestation, abi: ATTESTATION_ABI, functionName: "collateralisationRatio" });

  return {
    count:                  count ? Number(count) : 0,
    latestAttestation:      latest as { timestamp: bigint; totalNavUsdt: bigint; totalVaultDeposits: bigint; documentHash: string; documentUri: string; attester: string; valid: boolean } | undefined,
    collateralisationRatio: ratio ? Number(ratio) / 100 : 100,
  };
}
