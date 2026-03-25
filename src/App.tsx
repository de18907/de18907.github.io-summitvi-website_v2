import React, { useState } from "react";
import { auth, db, setDoc, doc, collection } from "./firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { Auth } from "./components/Auth";
import { Dashboard } from "./components/Dashboard";
import { Chat } from "./components/Chat";
import { ReportViewer } from "./components/ReportViewer";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LayoutDashboard, MessageSquare, FileText, Database, Sparkles, TrendingUp, Info } from "lucide-react";

export default function App() {
  const [user] = useAuthState(auth);
  const [activeTab, setActiveTab] = useState<"dashboard" | "chat" | "reports">("dashboard");
  const [seeding, setSeeding] = useState(false);

  const seedData = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      // Seed Accounts
      const accounts = [
        { id: "acc1", name: "Main Checking", type: "checking", balance: 5420.50, currency: "USD", ownerId: user.uid, createdAt: new Date().toISOString() },
        { id: "acc2", name: "High-Yield Savings", type: "savings", balance: 12500.00, currency: "USD", ownerId: user.uid, createdAt: new Date().toISOString() },
        { id: "acc3", name: "Travel Rewards Card", type: "credit", balance: -840.20, currency: "USD", ownerId: user.uid, createdAt: new Date().toISOString() },
      ];

      for (const acc of accounts) {
        await setDoc(doc(db, "accounts", acc.id), acc);
      }

      // Seed Transactions
      const transactions = [
        { id: "tx1", accountId: "acc1", amount: -45.20, category: "Food", date: new Date().toISOString(), ownerId: user.uid, type: "expense", description: "Lunch at Joe's" },
        { id: "tx2", accountId: "acc1", amount: 2500.00, category: "Salary", date: new Date().toISOString(), ownerId: user.uid, type: "income", description: "Monthly Paycheck" },
        { id: "tx3", accountId: "acc3", amount: -120.00, category: "Transport", date: new Date().toISOString(), ownerId: user.uid, type: "expense", description: "Gas Station" },
        { id: "tx4", accountId: "acc1", amount: -850.00, category: "Rent", date: new Date().toISOString(), ownerId: user.uid, type: "expense", description: "Apartment Rent" },
        { id: "tx5", accountId: "acc2", amount: 100.00, category: "Interest", date: new Date().toISOString(), ownerId: user.uid, type: "income", description: "Savings Interest" },
      ];

      for (const tx of transactions) {
        await setDoc(doc(db, "transactions", tx.id), tx);
      }

      // Seed Budgets
      const budgets = [
        { id: "bg1", category: "Food", limit: 500, spent: 320, period: "2024-03", ownerId: user.uid },
        { id: "bg2", category: "Transport", limit: 200, spent: 150, period: "2024-03", ownerId: user.uid },
      ];

      for (const bg of budgets) {
        await setDoc(doc(db, "budgets", bg.id), bg);
      }

      alert("DWH Seeded with sample financial data!");
    } catch (err) {
      console.error("Seeding failed:", err);
      alert("Failed to seed data. Check console for details.");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F8F9FC] text-gray-900 font-sans selection:bg-blue-100 selection:text-blue-900">
        {/* Navigation Bar */}
        <nav className="sticky top-0 z-40 bg-gray-900/95 backdrop-blur-md border-b border-white/10 px-6 py-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-inner">
              <Database className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight">FINANCE<span className="text-blue-400">DWH</span></h1>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-blue-400" />
                AI-Powered Explorer
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1 bg-white/5 p-1 rounded-2xl border border-white/10">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === "dashboard" ? "bg-white text-gray-900 shadow-md scale-105" : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              DASHBOARD
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === "chat" ? "bg-white text-gray-900 shadow-md scale-105" : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              AI CHAT
            </button>
            <button
              onClick={() => setActiveTab("reports")}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === "reports" ? "bg-white text-gray-900 shadow-md scale-105" : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <FileText className="w-4 h-4" />
              REPORTS
            </button>
          </div>

          <Auth />
        </nav>

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto py-8 px-6">
          {!user ? (
            <div className="h-[70vh] flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-8 animate-bounce">
                <TrendingUp className="w-12 h-12 text-blue-600" />
              </div>
              <h2 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">Master Your Financial Data</h2>
              <p className="text-lg text-gray-500 max-w-xl mb-10 font-medium leading-relaxed">
                Connect your accounts, analyze transactions, and generate AI-powered reports in seconds.
              </p>
              <Auth />
              <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl">
                <div className="p-6 bg-white rounded-3xl shadow-sm border border-gray-100">
                  <div className="p-3 bg-blue-50 rounded-2xl w-fit mb-4">
                    <Database className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">Centralized DWH</h3>
                  <p className="text-sm text-gray-500">All your financial records in one secure Firestore database.</p>
                </div>
                <div className="p-6 bg-white rounded-3xl shadow-sm border border-gray-100">
                  <div className="p-3 bg-purple-50 rounded-2xl w-fit mb-4">
                    <Sparkles className="w-6 h-6 text-purple-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">AI Insights</h3>
                  <p className="text-sm text-gray-500">Gemini 3.1 analyzes your data to find trends and anomalies.</p>
                </div>
                <div className="p-6 bg-white rounded-3xl shadow-sm border border-gray-100">
                  <div className="p-3 bg-orange-50 rounded-2xl w-fit mb-4">
                    <FileText className="w-6 h-6 text-orange-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">Smart Reports</h3>
                  <p className="text-sm text-gray-500">Generate professional Markdown reports with a single prompt.</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              {/* Welcome Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h2 className="text-3xl font-black text-gray-900 tracking-tight">Welcome back, {user.displayName?.split(' ')[0]}</h2>
                  <p className="text-gray-500 font-medium mt-1">Your financial DWH is up to date.</p>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={seedData}
                    disabled={seeding}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-50 text-blue-700 font-bold rounded-2xl hover:bg-blue-100 transition-all active:scale-95 disabled:opacity-50"
                  >
                    <Database className="w-5 h-5" />
                    {seeding ? "SEEDING..." : "SEED SAMPLE DATA"}
                  </button>
                </div>
              </div>

              {/* Mobile Tab Navigation */}
              <div className="md:hidden flex items-center gap-2 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm overflow-x-auto no-scrollbar">
                <button
                  onClick={() => setActiveTab("dashboard")}
                  className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === "dashboard" ? "bg-gray-900 text-white shadow-lg" : "text-gray-400 hover:bg-gray-50"
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  DASHBOARD
                </button>
                <button
                  onClick={() => setActiveTab("chat")}
                  className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === "chat" ? "bg-gray-900 text-white shadow-lg" : "text-gray-400 hover:bg-gray-50"
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  AI CHAT
                </button>
                <button
                  onClick={() => setActiveTab("reports")}
                  className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === "reports" ? "bg-gray-900 text-white shadow-lg" : "text-gray-400 hover:bg-gray-50"
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  REPORTS
                </button>
              </div>

              {/* Tab Content */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-8">
                  {activeTab === "dashboard" && <Dashboard />}
                  {activeTab === "chat" && <Chat />}
                  {activeTab === "reports" && <ReportViewer />}
                </div>

                {/* Sidebar Info / Quick Actions */}
                <div className="lg:col-span-4 space-y-8">
                  <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[2rem] text-white shadow-xl shadow-blue-200 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                      <Sparkles className="w-32 h-32" />
                    </div>
                    <h3 className="text-xl font-bold mb-4 relative z-10">AI Insights</h3>
                    <p className="text-blue-100 text-sm leading-relaxed mb-6 relative z-10">
                      Our AI has detected that your spending on <span className="font-bold text-white underline decoration-blue-300 underline-offset-4">Food & Dining</span> is 15% higher than last month.
                    </p>
                    <button 
                      onClick={() => { setActiveTab("chat"); }}
                      className="w-full py-3 bg-white text-blue-700 font-bold rounded-xl hover:bg-blue-50 transition-colors relative z-10 shadow-lg"
                    >
                      Analyze Spending
                    </button>
                  </div>

                  <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <Info className="w-5 h-5 text-gray-400" />
                      DWH Status
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Storage</span>
                        <span className="text-xs font-bold text-green-600">HEALTHY</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">AI Sync</span>
                        <span className="text-xs font-bold text-blue-600">ACTIVE</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Last Backup</span>
                        <span className="text-xs font-bold text-gray-900">2m ago</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="mt-20 py-12 border-t border-gray-100 bg-white">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-3">
              <Database className="w-5 h-5 text-gray-400" />
              <span className="text-sm font-bold text-gray-400 tracking-widest uppercase">FinanceDWH © 2024</span>
            </div>
            <div className="flex items-center gap-8">
              <a href="#" className="text-xs font-bold text-gray-400 hover:text-gray-900 transition-colors uppercase tracking-widest">Privacy</a>
              <a href="#" className="text-xs font-bold text-gray-400 hover:text-gray-900 transition-colors uppercase tracking-widest">Terms</a>
              <a href="#" className="text-xs font-bold text-gray-400 hover:text-gray-900 transition-colors uppercase tracking-widest">Support</a>
            </div>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}
