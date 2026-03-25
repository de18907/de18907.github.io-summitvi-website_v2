import React, { useState, useEffect } from "react";
import { db, auth, collection, query, where, onSnapshot, OperationType, handleFirestoreError } from "../firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { FileText, Calendar, ChevronRight, X, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";

export const ReportViewer = () => {
  const [user] = useAuthState(auth);
  const [reports, setReports] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);

  useEffect(() => {
    if (!user) return;

    const reportsQuery = query(collection(db, "reports"), where("ownerId", "==", user.uid));
    const unsubscribe = onSnapshot(reportsQuery, (snapshot) => {
      setReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, "reports"));

    return () => unsubscribe();
  }, [user]);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-xl">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">AI Reports</h3>
        </div>
        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{reports.length} Generated</span>
      </div>

      <div className="divide-y divide-gray-50 max-h-[400px] overflow-y-auto">
        {reports.length > 0 ? (
          reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((report) => (
            <div 
              key={report.id} 
              onClick={() => setSelectedReport(report)}
              className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-gray-50 rounded-xl group-hover:bg-blue-50 transition-colors">
                  <Sparkles className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900 line-clamp-1">{report.title}</div>
                  <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3 h-3" />
                    {new Date(report.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-blue-600 transition-colors" />
            </div>
          ))
        ) : (
          <div className="p-12 text-center text-gray-400">
            No reports generated yet. Ask the AI to create one!
          </div>
        )}
      </div>

      {/* Modal for Report Content */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-600 rounded-2xl">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedReport.title}</h2>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-1">
                    Generated on {new Date(selectedReport.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedReport(null)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 prose prose-blue max-w-none">
              <ReactMarkdown>{selectedReport.content}</ReactMarkdown>
            </div>
            <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-between items-center">
              <div className="text-xs text-gray-400 font-medium">
                Query: <span className="italic">"{selectedReport.query}"</span>
              </div>
              <button 
                onClick={() => setSelectedReport(null)}
                className="px-6 py-2 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-colors"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
