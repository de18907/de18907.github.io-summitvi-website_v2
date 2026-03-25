import React, { useState, useEffect } from "react";
import { db, auth, collection, query, where, onSnapshot, OperationType, handleFirestoreError } from "../firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { Wallet, TrendingUp, TrendingDown, Plus, PieChart, CreditCard, Banknote } from "lucide-react";
import { cn } from "../lib/utils";

export const Dashboard = () => {
  const [user] = useAuthState(auth);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const accountsQuery = query(collection(db, "accounts"), where("ownerId", "==", user.uid));
    const transactionsQuery = query(collection(db, "transactions"), where("ownerId", "==", user.uid));

    const unsubscribeAccounts = onSnapshot(accountsQuery, (snapshot) => {
      setAccounts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, "accounts"));

    const unsubscribeTransactions = onSnapshot(transactionsQuery, (snapshot) => {
      setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, "transactions"));

    return () => {
      unsubscribeAccounts();
      unsubscribeTransactions();
    };
  }, [user]);

  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);
  const recentTransactions = transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  if (loading) return <div className="p-8 text-center text-gray-500 animate-pulse">Loading DWH data...</div>;

  return (
    <div className="space-y-8 p-6 max-w-7xl mx-auto">
      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Net Worth</span>
            <div className="p-2 bg-blue-50 rounded-xl">
              <Wallet className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900 tracking-tight">
            ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-4 text-sm text-green-600 font-medium flex items-center gap-1">
            <TrendingUp className="w-4 h-4" />
            +2.4% from last month
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Active Accounts</span>
            <div className="p-2 bg-purple-50 rounded-xl">
              <CreditCard className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900 tracking-tight">
            {accounts.length}
          </div>
          <div className="mt-4 text-sm text-gray-500">
            Across {new Set(accounts.map(a => a.type)).size} types
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Monthly Spend</span>
            <div className="p-2 bg-orange-50 rounded-xl">
              <TrendingDown className="w-5 h-5 text-orange-600" />
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900 tracking-tight">
            $1,240.00
          </div>
          <div className="mt-4 text-sm text-orange-600 font-medium flex items-center gap-1">
            <TrendingDown className="w-4 h-4" />
            -12% from last month
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Transactions */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-bottom border-gray-50 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Recent Transactions</h3>
            <button className="text-sm font-medium text-blue-600 hover:text-blue-700">View All</button>
          </div>
          <div className="divide-y divide-gray-50">
            {recentTransactions.length > 0 ? (
              recentTransactions.map((tx) => (
                <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "p-3 rounded-2xl",
                      tx.type === 'income' ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                    )}>
                      {tx.type === 'income' ? <Plus className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{tx.category}</div>
                      <div className="text-xs text-gray-500">{new Date(tx.date).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div className={cn(
                    "font-bold text-lg",
                    tx.type === 'income' ? "text-green-600" : "text-gray-900"
                  )}>
                    {tx.type === 'income' ? '+' : '-'}${Math.abs(tx.amount).toFixed(2)}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-gray-400">No transactions recorded yet.</div>
            )}
          </div>
        </div>

        {/* Accounts List */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-bottom border-gray-50 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Your Accounts</h3>
            <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
              <Plus className="w-5 h-5 text-gray-600" />
            </button>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {accounts.length > 0 ? (
              accounts.map((acc) => (
                <div key={acc.id} className="p-5 rounded-2xl border border-gray-100 bg-gray-50/50 hover:border-blue-200 transition-all cursor-pointer group">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      {acc.type === 'checking' ? <Banknote className="w-5 h-5 text-blue-600" /> : <PieChart className="w-5 h-5 text-purple-600" />}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{acc.type}</span>
                  </div>
                  <div className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{acc.name}</div>
                  <div className="text-xl font-bold text-gray-900 mt-1">${acc.balance.toLocaleString()}</div>
                </div>
              ))
            ) : (
              <div className="col-span-2 p-12 text-center text-gray-400">No accounts linked.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
