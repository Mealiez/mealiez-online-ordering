"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { getClientUser } from "@/lib/auth/client-session";
import { createClient } from "@/lib/supabase/client";
import { getDeferredFeatureGate } from "@/lib/commerce/deferred-features";

interface Transaction {
  id: string;
  amount: number;
  type: "credit" | "debit";
  ref?: string;
  created_at: string;
}

export default function WalletPage() {
  const [balance, setBalance] = useState(0.0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const walletGate = getDeferredFeatureGate("wallet");

  useEffect(() => {
    loadWalletData();
  }, []);

  const loadWalletData = async () => {
    setLoading(true);
    const currentUser = await getClientUser();

    let fetchedBalance = 0;
    let fetchedTx: Transaction[] = [];

    // 01.08 containment: preserve read-only historical Supabase records; no mock localStorage seed or writes.
    if (currentUser?.id) {
      try {
        const supabase = createClient();

        const { data: wallet } = await supabase
          .from("wallets")
          .select("id, balance")
          .eq("user_id", currentUser.id)
          .maybeSingle();

        if (wallet) {
          fetchedBalance = Number(wallet.balance);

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
        console.error("Failed to load historical wallet data", e);
      }
    }

    setBalance(fetchedBalance);
    setTransactions(fetchedTx);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen space-y-8 animate-fade-in">
      <div className="flex items-center justify-between border-b pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Payments & Balance</span>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mt-1">Digital Wallet</h1>
        </div>
        <Button variant="outline" size="sm" onClick={loadWalletData} disabled={loading} className="min-h-[40px] px-3.5" aria-label="Refresh wallet history">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* Deferred feature notice */}
      <div className="p-4 rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 flex items-start gap-3 text-sm">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Digital Wallet Temporarily Unavailable</p>
          <p className="text-xs leading-relaxed">
            {walletGate.message} Historical balances and transactions remain preserved in read-only mode.
          </p>
          <Link href="/marketplace" className="inline-block text-xs font-bold underline mt-1">
            Return to Marketplace
          </Link>
        </div>
      </div>

      {/* Wallet Summary Card (read-only) */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute left-1/4 bottom-0 w-36 h-36 bg-blue-500/10 rounded-full blur-xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div>
            <p className="text-white/60 text-xs font-semibold tracking-wider uppercase">Historical Balance</p>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mt-1.5">
              ₹{balance.toFixed(2)}
            </h2>
            <div className="flex items-center gap-1.5 text-[11px] text-white/70 mt-3 bg-white/5 backdrop-blur-md py-1 px-2.5 rounded-full border border-white/10 w-fit">
              <AlertCircle className="w-3.5 h-3.5" /> Top-ups and wallet payments are currently disabled.
            </div>
          </div>
        </div>
      </div>

      {/* Transactions List (read-only) */}
      <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
        <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800/80">
          <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">Transaction History</h3>
          <p className="text-xs text-gray-500">Read-only view of historical credits and debits linked to your account.</p>
        </CardHeader>
        <CardContent className="p-0">
          {transactions.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">
              No historical wallet transactions recorded.
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {transactions.map((tx) => (
                <div key={tx.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2.5 rounded-xl shrink-0 ${
                        tx.type === "credit"
                          ? "bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400"
                          : "bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400"
                      }`}
                    >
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

                  <span
                    className={`font-extrabold text-base ${
                      tx.type === "credit" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {tx.type === "credit" ? "+" : "-"}₹{Number(tx.amount).toFixed(2)}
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
