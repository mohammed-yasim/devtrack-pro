import React from 'react';
import { X, Sparkles, AlertCircle } from 'lucide-react';

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  analysis: string;
  isLoading: boolean;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ isOpen, onClose, analysis, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b bg-indigo-600 text-white">
          <div className="flex items-center gap-2">
            <Sparkles size={20} className="text-yellow-300" />
            <h2 className="text-lg font-bold">Project Intelligence</h2>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto bg-slate-50 flex-1">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
              <p className="text-gray-500 font-medium animate-pulse">Analyzing project status with Gemini...</p>
            </div>
          ) : (
            <div className="prose prose-sm prose-indigo max-w-none">
              {analysis ? (
                <div className="whitespace-pre-wrap">{analysis}</div>
              ) : (
                <div className="flex flex-col items-center text-center text-gray-500 py-8">
                  <AlertCircle size={48} className="mb-2 text-gray-300" />
                  <p>No analysis available.</p>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="p-4 border-t bg-gray-50 text-xs text-gray-400 text-center">
          Powered by Google Gemini 2.5 Flash
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;