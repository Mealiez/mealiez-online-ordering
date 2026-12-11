"use client";

import React, { useState, useEffect } from "react";
import { Wallet, ArrowDownLeft, ArrowUpRight, Plus, AlertCircle, RefreshCw, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { getClientUser, type AuthUser } from "@/lib/auth/client-session";
import { createClient } from "@/lib/supabase/client";

interface Transaction {
  id: string;
  amount: number;
  type: "credit" | "debit";
  ref?: string;
  created_at: string;
}

export default function WalletPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [balance, setBalance] = useState(0.00);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [topUpAmount, setTopUpAmount] = useState("");
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [topUpProcessing, setTopUpProcessing] = useState(false);
  const [topUpSuccess, setTopUpSuccess] = useState(false);

  useEffect(() => {
    loadWalletData();
  }, []);

  const loadWalletData = async () => {
    setLoading(true);
    const currentUser = await getClientUser();
    setUser(currentUser);

    let fetchedBalance = 0;
    let fetchedTx: Transaction[] = [];

    if (currentUser?.id) {
      try {
        const supabase = createClient();
        
        // 1. Fetch wallet
        const { data: wallet } = await supabase
          .from("wallets")
          .select("id, balance")
          .eq("user_id", currentUser.id)
          .single();

        if (wallet) {
          fetchedBalance = Number(wallet.balance);
          
          // 2. Fetch transactions
          const { data: txData } = await supabase
            .from("wallet_transactions")
            .select("id, amount, type, ref, created_at")
            .eq("wallet_id", wallet.id)
            .order("created_at", { ascending: false });

          if (txData) {
            fetchedTx = txData as Transaction[];
          }
        }
      } catch (e) {
        console.error("Failed to load Supabase wallet data", e);
      }
    }

    // Local Storage Mock Fallback (so it works without Supabase or in guest demo mode)
    if (fetchedBalance === 0) {
      const cachedBalance = localStorage.getItem("mealiez_wallet_balance");
      fetchedBalance = cachedBalance ? Number(cachedBalance) : 250.00;
    }
    if (fetchedTx.length === 0) {
      const cachedTx = localStorage.getItem("mealiez_wallet_txs");
      if (cachedTx) {
        try {
          fetchedTx = JSON.parse(cachedTx);
        } catch (e) {}
      } else {
        // Default seed data
        fetchedTx = [
          {
            id: "tx_1",
            amount: 50.00,
            type: "debit",
            ref: "ord_d82h93f",
            created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
          },
          {
            id: "tx_2",
            amount: 300.00,
            type: "credit",
            ref: "UPI Top-up",
            created_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
          }
        ];
        localStorage.setItem("mealiez_wallet_txs", JSON.stringify(fetchedTx));
      }
    }

    setBalance(fetchedBalance);
    setTransactions(fetchedTx);
    setLoading(false);
  };

  const handleTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(topUpAmount);
    if (!amount || amount <= 0) return;

    setTopUpProcessing(true);

    try {
      const newBalance = balance + amount;
      const txId = "tx_" + Math.random().toString(36).substring(2, 9);
      const newTx: Transaction = {
        id: txId,
        amount: amount,
        type: "credit",
        ref: "UPI Top-up",
        created_at: new Date().toISOString()
      };

      // Write to Supabase if signed in
      if (user?.id) {
        const supabase = createClient();
        
        let { data: wallet } = await supabase
          .from("wallets")
          .select("id")
          .eq("user_id", user.id)
          .single();

        // Create wallet record if not exists
        if (!wallet) {
          const { data: createdWallet } = await supabase
            .from("wallets")
            .insert({ user_id: user.id, balance: amount })
            .select()
            .single();
          wallet = createdWallet;
        } else {
          await supabase
            .from("wallets")
            .update({ balance: newBalance })
            .eq("id", wallet.id);
        }

        if (wallet) {
          await supabase.from("wallet_transactions").insert({
            wallet_id: wallet.id,
            amount: amount,
            type: "credit",
            ref: "UPI Top-up"
          });
        }
      }

      // Local storage updates
      const updatedTxs = [newTx, ...transactions];
      setBalance(newBalance);
      setTransactions(updatedTxs);
      localStorage.setItem("mealiez_wallet_balance", newBalance.toString());
      localStorage.setItem("mealiez_wallet_txs", JSON.stringify(updatedTxs));

      // Trigger standard event to refresh headers
      window.dispatchEvent(new Event("storage"));

      setTopUpSuccess(true);
      setTopUpAmount("");
      setTimeout(() => {
        setTopUpSuccess(false);
        setIsTopUpOpen(false);
      }, 2500);
    } catch (e) {
      alert("Top up transaction failed. Please try again.");
    } finally {
      setTopUpProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen space-y-8 animate-fade-in">
      <div className="flex items-center justify-between border-b pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Payments & Balance</span>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mt-1">Digital Wallet</h1>
        </div>
        <Button variant="outline" size="sm" onClick={loadWalletData} disabled={loading} className="min-h-[40px] px-3.5">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* Wallet Card */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute left-1/4 bottom-0 w-36 h-36 bg-blue-500/10 rounded-full blur-xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div>
            <p className="text-white/60 text-xs font-semibold tracking-wider uppercase">Available Balance</p>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mt-1.5">
              ₹{balance.toFixed(2)}
            </h2>
            <div className="flex items-center gap-1.5 text-[11px] text-white/50 mt-3 bg-white/5 backdrop-blur-md py-1 px-2.5 rounded-full border border-white/5 w-fit">
              <AlertCircle className="w-3.5 h-3.5" /> Used for high-speed single-tap meal checkouts.
            </div>
          </div>

          <Button
            onClick={() => setIsTopUpOpen(true)}
            className="bg-white hover:bg-white/95 text-indigo-950 font-bold px-6 py-5 rounded-2xl shadow-lg hover:scale-102 active:scale-98 transition shrink-0"
          >
            <Plus className="w-5 h-5 mr-2" /> Top-Up Balance
          </Button>
        </div>
      </div>

      {/* Top-up Form Overlay */}
      {isTopUpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm px-4">
          <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-3xl p-6 shadow-2xl max-w-md w-full animate-scale-up">
            {topUpSuccess ? (
              <div className="text-center py-6 space-y-3">
                <div className="inline-flex p-3 rounded-full bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400 mb-2">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Top-Up Successful!</h3>
                <p className="text-sm text-gray-500">Your wallet balance has been successfully credited.</p>
              </div>
            ) : (
              <form onSubmit={handleTopUp} className="space-y-4">
                <div className="flex items-center justify-between border-b pb-3 mb-2">
                  <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-blue-600" /> Top-Up Wallet
                  </h3>
                  <button 
                    type="button" 
                    onClick={() => setIsTopUpOpen(false)}
                    className="text-gray-400 hover:text-gray-600 font-bold"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Amount to Load (₹)</label>
                  <input
                    type="number"
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    required
                    placeholder="Enter amount (e.g. 500)"
                    min={10}
                    className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 text-lg font-bold dark:bg-gray-950 dark:border-gray-800"
                  />
                </div>

                {/* Quick select badges */}
                <div className="flex gap-2">
                  {[200, 500, 1000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setTopUpAmount(amt.toString())}
                      className="px-3 py-1.5 text-xs font-bold rounded-lg border hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-950 text-gray-700 dark:text-gray-300"
                    >
                      +₹{amt}
                    </button>
                  ))}
                </div>

                <div className="pt-4 flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsTopUpOpen(false)}
                    className="w-full font-semibold min-h-[44px]"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={topUpProcessing}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold min-h-[44px]"
                  >
                    {topUpProcessing ? "Processing..." : "Deposit Money"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Transactions List */}
      <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
        <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800/80">
          <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">Transaction History</h3>
          <p className="text-xs text-gray-500">Review all credits and debits linked to your account.</p>
        </CardHeader>
        <CardContent className="p-0">
          {transactions.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No transactions recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {transactions.map((tx) => (
                <div key={tx.id} className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-gray-50/50 dark:hover:bg-gray-800/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl shrink-0 ${
                      tx.type === "credit" 
                        ? "bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400" 
                        : "bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400"
                    }`}>
                      {tx.type === "credit" ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-900 dark:text-gray-100 leading-tight">
                        {tx.type === "credit" ? "Funds Added" : "Checkout Debit"}
                      </p>
                      <p className="text-[10px] text-gray-500 mt-1">
                        Ref: <span className="font-mono">{tx.ref || tx.id}</span> • {new Date(tx.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <span className={`font-extrabold text-base ${
                    tx.type === "credit" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                  }`}>
                    {tx.type === "credit" ? "+" : "-"}₹{tx.amount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}