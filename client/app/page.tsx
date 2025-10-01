"use client";

import { useEffect, useState } from "react";
import { ethers } from "ethers";
import BookContainer from "./components/bookContainer";
// import Library from "../utils/Library.json";                 // if you need the contract later
// import { LibraryContractAddress } from "../config";          // if you have one

// allow window.ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}

const SEPOLIA_CHAIN_ID_HEX = "0xaa36a7"; // 11155111

export default function Home() {
  const [currentAccount, setCurrentAccount] = useState<string>("");
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  // const [contract, setContract] = useState<ethers.Contract | null>(null);

  /** Ensure MetaMask is present and return the EIP-1193 provider */
  const getEthereum = () => {
    if (typeof window === "undefined" || !window.ethereum) {
      throw new Error("MetaMask not detected");
    }
    return window.ethereum;
    };

  /** Make sure we are on Sepolia; try switch, then add if missing */
  const ensureSepolia = async (ethereum: any) => {
    const chainId: string = await ethereum.request({ method: "eth_chainId" });
    if (chainId === SEPOLIA_CHAIN_ID_HEX) return;

    try {
      await ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
      });
    } catch (err: any) {
      // 4902 = chain not added
      if (err?.code === 4902) {
        await ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: SEPOLIA_CHAIN_ID_HEX,
              chainName: "Sepolia",
              nativeCurrency: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },
              rpcUrls: ["https://sepolia.infura.io/v3/<YOUR_INFURA_ID>"],
              blockExplorerUrls: ["https://sepolia.etherscan.io"],
            },
          ],
        });
      } else {
        throw err;
      }
    }
  };

  /** Connect button handler */
  const connectWallet = async () => {
    try {
      const ethereum = getEthereum();

      await ensureSepolia(ethereum);

      // request accounts
      const accounts: string[] = await ethereum.request({ method: "eth_requestAccounts" });
      const account = accounts[0];
      if (!account) throw new Error("No account returned");
      setCurrentAccount(account);

      // create provider/signer (ethers v6)
      const browserProvider = new ethers.BrowserProvider(ethereum);
      const s = await browserProvider.getSigner();
      setProvider(browserProvider);
      setSigner(s);

      // If you want the contract instance:
      // const c = new ethers.Contract(LibraryContractAddress, Library.abi, s);
      // setContract(c);

      console.log("Connected:", account);
    } catch (e) {
      console.error(e);
      alert((e as Error).message || "Failed to connect wallet");
    }
  };

  /** Auto-detect if already connected + wire listeners */
  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) return;

    const ethereum = window.ethereum;

    // if already authorized, populate state
    (async () => {
      try {
        const accounts: string[] = await ethereum.request({ method: "eth_accounts" });
        if (accounts.length) {
          setCurrentAccount(accounts[0]);
          const bp = new ethers.BrowserProvider(ethereum);
          setProvider(bp);
          setSigner(await bp.getSigner());
        }
      } catch (e) {
        console.warn("accounts check failed:", e);
      }
    })();

    // listeners
    const onAccountsChanged = (accs: string[]) => setCurrentAccount(accs[0] ?? "");
    const onChainChanged = () => window.location.reload();

    ethereum.on("accountsChanged", onAccountsChanged);
    ethereum.on("chainChanged", onChainChanged);

    return () => {
      ethereum.removeListener?.("accountsChanged", onAccountsChanged);
      ethereum.removeListener?.("chainChanged", onChainChanged);
    };
  }, []);

  /** Small helper to show a short address */
  const short = (addr: string) => addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : "";

  return (
    <main className="min-h-dvh bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <section className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-6">
        <h1 className="text-2xl font-bold tracking-tight">Library Dashboard</h1>

        <button
          onClick={connectWallet}
          className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-medium shadow-sm transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
        >
          {currentAccount ? `Connected: ${short(currentAccount)}` : "Connect Wallet"}
        </button>
      </section>

      {/* Your existing components go here */}
      <BookContainer />
    </main>
  );
}
