import React, { useState, useRef, useEffect } from "react";
import { startChat, generateReport, generateQueryIntent, ChatMessage } from "../services/geminiService";
import { auth, db, collection, query, where, getDocs, OperationType, handleFirestoreError, setDoc, doc } from "../firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { Send, Bot, User as UserIcon, Loader2, FileText, Sparkles, MessageSquare, Wallet, PieChart } from "lucide-react";
import ReactMarkdown from "react-markdown";

export const Chat = () => {
  const [user] = useAuthState(auth);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const chatRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chatRef.current) {
      chatRef.current = startChat("You are a financial DWH assistant. You help users understand their financial data, generate reports, and analyze trends. You have access to their accounts, transactions, and budgets. Be professional, insightful, and helpful.");
    }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !user) return;

    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: "user", parts: [{ text: userMsg }] }]);
    setLoading(true);

    try {
      // 1. Determine intent
      const intent = await generateQueryIntent(userMsg);
      console.log("AI Intent:", intent);

      let contextData: any = {};
      
      // 2. Fetch data if needed
      if (intent.collections && intent.collections.length > 0) {
        for (const col of intent.collections) {
          try {
            const q = query(collection(db, col), where("ownerId", "==", user.uid));
            const snapshot = await getDocs(q);
            contextData[col] = snapshot.docs.map(d => d.data());
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, col);
          }
        }
      }

      // 3. Generate response or report
      let responseText = "";
      if (userMsg.toLowerCase().includes("report") || userMsg.toLowerCase().includes("informe")) {
        responseText = await generateReport(contextData, userMsg);
        
        // Save report to Firestore
        const reportId = crypto.randomUUID();
        await setDoc(doc(db, "reports", reportId), {
          id: reportId,
          title: `AI Report: ${userMsg.slice(0, 30)}...`,
          content: responseText,
          query: userMsg,
          ownerId: user.uid,
          createdAt: new Date().toISOString()
        });
        
        responseText = `📊 **Report Generated!**\n\nI've analyzed your data and created a detailed report. You can find it in your reports section.\n\n---\n\n${responseText}`;
      } else {
        const result = await chatRef.current.sendMessage({
          message: `Context Data: ${JSON.stringify(contextData)}\n\nUser Question: ${userMsg}`
        });
        responseText = result.text;
      }

      setMessages(prev => [...prev, { role: "model", parts: [{ text: responseText }] }]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages(prev => [...prev, { role: "model", parts: [{ text: "I'm sorry, I encountered an error while processing your request. Please try again." }] }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-gray-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500 rounded-xl">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-sm">AI Financial Assistant</div>
            <div className="text-[10px] text-blue-300 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Powered by Gemini 3.1 Pro
            </div>
          </div>
        </div>
        <MessageSquare className="w-5 h-5 text-gray-400" />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/30">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
              <Bot className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">How can I help you today?</h3>
            <p className="text-sm text-gray-500 max-w-xs mt-2">
              Ask me to "Generate a monthly spending report" or "Analyze my accounts".
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === "user" ? "bg-gray-200" : "bg-blue-600"
              }`}>
                {msg.role === "user" ? <UserIcon className="w-4 h-4 text-gray-600" /> : <Bot className="w-4 h-4 text-white" />}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                msg.role === "user" 
                  ? "bg-gray-900 text-white rounded-tr-none" 
                  : "bg-white text-gray-800 border border-gray-100 rounded-tl-none"
              }`}>
                <div className="prose prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-gray-800 prose-pre:text-white">
                  <ReactMarkdown>{msg.parts[0].text}</ReactMarkdown>
                </div>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="p-4 bg-white border border-gray-100 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                <span className="text-xs font-medium text-gray-500">Analyzing DWH...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-gray-100">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask about your finances or request a report..."
            className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="absolute right-2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button 
            onClick={() => setInput("Generate a summary report of my accounts")}
            className="flex-shrink-0 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-[10px] font-bold text-gray-500 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all flex items-center gap-1.5"
          >
            <FileText className="w-3 h-3" />
            SUMMARY REPORT
          </button>
          <button 
            onClick={() => setInput("What is my total balance across all accounts?")}
            className="flex-shrink-0 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-[10px] font-bold text-gray-500 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all flex items-center gap-1.5"
          >
            <Wallet className="w-3 h-3" />
            TOTAL BALANCE
          </button>
          <button 
            onClick={() => setInput("Analyze my spending categories")}
            className="flex-shrink-0 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-[10px] font-bold text-gray-500 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all flex items-center gap-1.5"
          >
            <PieChart className="w-3 h-3" />
            SPENDING ANALYSIS
          </button>
        </div>
      </div>
    </div>
  );
};
