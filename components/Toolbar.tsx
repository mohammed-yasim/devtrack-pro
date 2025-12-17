import React, { useRef } from 'react';
import { Download, Upload, Plus, Trash2, BrainCircuit, Wand2, Layout } from 'lucide-react';

interface ToolbarProps {
  onAddFeature: () => void;
  onClearAll: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onAnalyze: () => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

const Toolbar: React.FC<ToolbarProps> = ({ 
  onAddFeature, 
  onClearAll, 
  onExport, 
  onImport, 
  onAnalyze, 
  onGenerate,
  isGenerating 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImport(file);
    }
    // Reset input so same file can be selected again if needed
    if (event.target) event.target.value = '';
  };

  return (
    <div className="flex flex-col md:flex-row gap-4 justify-between items-center p-4 bg-white border-b border-gray-200 shadow-sm sticky top-0 z-20">
      <div className="flex items-center gap-2">
        <div className="bg-indigo-600 text-white p-2 rounded-lg mr-2">
          <Layout size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-800 leading-tight">DevTrack Pro</h1>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Feature Development Status Tracker</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center justify-center">
        
        {/* Primary Actions */}
        <button
          onClick={onAddFeature}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-sm font-medium transition-colors shadow-sm"
        >
          <Plus size={16} />
          Add Feature
        </button>

        <div className="h-6 w-px bg-gray-300 mx-2 hidden md:block"></div>

        {/* Data Management */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".json"
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md text-sm font-medium transition-colors"
          title="Import JSON"
        >
          <Upload size={16} />
          Import
        </button>
        <button
          onClick={onExport}
          className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md text-sm font-medium transition-colors"
          title="Export JSON"
        >
          <Download size={16} />
          Export
        </button>

        <div className="h-6 w-px bg-gray-300 mx-2 hidden md:block"></div>

         {/* AI Features */}
         <button
          onClick={onGenerate}
          disabled={isGenerating}
          className="flex items-center gap-2 px-3 py-2 bg-purple-50 border border-purple-200 hover:bg-purple-100 text-purple-700 rounded-md text-sm font-medium transition-colors"
          title="Generate Sample Data with AI"
        >
          <Wand2 size={16} className={isGenerating ? "animate-spin" : ""} />
          <span className="hidden lg:inline">Gen Data</span>
        </button>

         <button
          onClick={onAnalyze}
          className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 hover:from-indigo-100 hover:to-blue-100 text-indigo-700 rounded-md text-sm font-medium transition-colors"
          title="Analyze Project with AI"
        >
          <BrainCircuit size={16} />
          <span className="hidden lg:inline">AI Insights</span>
        </button>

        <div className="h-6 w-px bg-gray-300 mx-2 hidden md:block"></div>

        <button
          onClick={() => {
            if(window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
              onClearAll();
            }
          }}
          className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-md text-sm font-medium transition-colors"
          title="Clear All Data"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default Toolbar;