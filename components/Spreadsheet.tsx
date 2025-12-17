import React, { useState } from 'react';
import { FeatureGroup, TrackedItem, StatusType } from '../types';
import { COLUMNS } from '../constants';
import TextCell from './TextCell';
import StatusCell from './StatusCell';
import { X, Plus, ChevronDown, ChevronRight, GripVertical, Trash2 } from 'lucide-react';

interface SpreadsheetProps {
  features: FeatureGroup[];
  onUpdateFeatureName: (featureId: string, name: string) => void;
  onDeleteFeature: (featureId: string) => void;
  onAddSubFeature: (featureId: string) => void;
  onUpdateSubFeatureName: (featureId: string, subFeatureId: string, name: string) => void;
  onDeleteSubFeature: (featureId: string, subFeatureId: string) => void;
  onAddItem: (featureId: string, subFeatureId: string) => void;
  onUpdateItem: (featureId: string, subFeatureId: string, itemId: string, field: keyof TrackedItem, value: any) => void;
  onDeleteItem: (featureId: string, subFeatureId: string, itemId: string) => void;
}

const Spreadsheet: React.FC<SpreadsheetProps> = ({ 
  features, 
  onUpdateFeatureName, 
  onDeleteFeature,
  onAddSubFeature,
  onUpdateSubFeatureName,
  onDeleteSubFeature,
  onAddItem, 
  onUpdateItem, 
  onDeleteItem 
}) => {
  // Local state to track collapsed features
  const [collapsedFeatures, setCollapsedFeatures] = useState<Record<string, boolean>>({});

  const toggleFeatureCollapse = (featureId: string) => {
    setCollapsedFeatures(prev => ({
      ...prev,
      [featureId]: !prev[featureId]
    }));
  };
  
  if (features.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8">
        <p className="text-xl mb-4">No Features Tracked</p>
        <p className="text-sm">Click "Add Feature" to get started.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto bg-gray-100 p-6 space-y-6 pb-32">
      {features.map((feature) => {
        const isCollapsed = collapsedFeatures[feature.id];

        return (
          <div key={feature.id} className="bg-white rounded-lg border border-gray-300 shadow-sm overflow-hidden transition-all duration-300">
            
            {/* Feature Header */}
            <div className="bg-indigo-50 border-b border-indigo-100 p-4 flex items-center justify-between group">
              <div className="flex items-center gap-3 flex-1">
                <button 
                  onClick={() => toggleFeatureCollapse(feature.id)}
                  className="text-indigo-400 hover:text-indigo-700 transition-colors"
                  title={isCollapsed ? "Expand Feature" : "Collapse Feature"}
                >
                  {isCollapsed ? <ChevronRight size={22} /> : <ChevronDown size={22} />}
                </button>
                <div className="flex items-center gap-2 flex-1">
                    <span className="text-xs font-bold text-indigo-800 uppercase tracking-wide px-2 py-0.5 bg-indigo-100 rounded">Feature</span>
                    <input 
                        type="text" 
                        value={feature.name} 
                        onChange={(e) => onUpdateFeatureName(feature.id, e.target.value)}
                        placeholder="Feature Name (e.g., User Management)"
                        className="flex-1 text-lg font-bold text-gray-800 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-indigo-500 focus:outline-none px-1"
                    />
                </div>
              </div>
              
              {/* Actions - Always visible now */}
              <div className="flex items-center gap-3">
                <button 
                    onClick={() => onAddSubFeature(feature.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-white text-indigo-700 border border-indigo-200 shadow-sm rounded text-xs font-bold hover:bg-indigo-50 hover:border-indigo-300 transition-all"
                    title="Add another Subfeature to this Feature"
                >
                    <Plus size={14} strokeWidth={2.5} /> Subfeature
                </button>
                <div className="w-px h-4 bg-indigo-200"></div>
                <button 
                  onClick={() => onDeleteFeature(feature.id)}
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                  title="Delete Feature"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            {/* Subfeatures List - Hidden if collapsed */}
            {!isCollapsed && (
              <div className="p-4 space-y-6 bg-gray-50/50">
                {feature.subfeatures.length === 0 ? (
                     <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-lg">
                        <p className="text-sm text-gray-400 mb-2">No subfeatures yet.</p>
                        <button 
                            onClick={() => onAddSubFeature(feature.id)}
                            className="text-indigo-600 font-medium text-sm hover:underline"
                        >
                            + Add a Subfeature
                        </button>
                     </div>
                ) : (
                    <>
                    {feature.subfeatures.map(sub => (
                        <div key={sub.id} className="border border-gray-200 rounded-md bg-white shadow-sm">
                            
                            {/* Subfeature Header */}
                            <div className="flex items-center justify-between p-3 bg-gray-50 border-b border-gray-200 group/sub">
                                <div className="flex items-center gap-2 flex-1">
                                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Subfeature</span>
                                    <input 
                                        type="text" 
                                        value={sub.name} 
                                        onChange={(e) => onUpdateSubFeatureName(feature.id, sub.id, e.target.value)}
                                        placeholder="Subfeature Name"
                                        className="flex-1 text-sm font-semibold text-gray-700 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-indigo-400 focus:outline-none px-1"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onDeleteSubFeature(feature.id, sub.id);
                                    }}
                                    className="text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors p-1.5"
                                    title="Delete Subfeature"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            {/* Items Table */}
                            <div className="overflow-x-auto">
                                <table className="min-w-full border-collapse">
                                    <thead className="bg-gray-50">
                                        <tr>
                                        {COLUMNS.map((col) => (
                                            <th
                                            key={col.key}
                                            scope="col"
                                            className={`px-3 py-2 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wider border-r border-b border-gray-200 last:border-r-0 ${col.width}`}
                                            >
                                            {col.label}
                                            </th>
                                        ))}
                                        <th className="w-8 border-b border-gray-200 bg-gray-50"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white">
                                        {sub.items.length === 0 ? (
                                        <tr>
                                            <td colSpan={COLUMNS.length + 1} className="px-4 py-4 text-center text-gray-400 text-sm italic">
                                                No functionality items.
                                            </td>
                                        </tr>
                                        ) : (
                                        sub.items.map((item) => (
                                            <tr key={item.id} className="hover:bg-blue-50/20 transition-colors group/row">
                                            {COLUMNS.map((col) => (
                                                <td key={`${item.id}-${col.key}`} className="border-r border-b border-gray-200 h-9 p-0 last:border-r-0 relative">
                                                {col.type === 'status' ? (
                                                    <StatusCell
                                                    value={item[col.key] as StatusType}
                                                    onChange={(val) => onUpdateItem(feature.id, sub.id, item.id, col.key, val)}
                                                    />
                                                ) : (
                                                    <TextCell
                                                    value={item[col.key] as string}
                                                    onChange={(val) => onUpdateItem(feature.id, sub.id, item.id, col.key, val)}
                                                    placeholder={col.key === 'item' ? 'Describe functionality...' : ''}
                                                    />
                                                )}
                                                </td>
                                            ))}
                                            <td className="px-1 py-1 border-b border-gray-200 text-center">
                                                <button
                                                onClick={() => onDeleteItem(feature.id, sub.id, item.id)}
                                                className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover/row:opacity-100"
                                                title="Delete Row"
                                                >
                                                <X size={14} />
                                                </button>
                                            </td>
                                            </tr>
                                        ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Subfeature Footer */}
                            <div className="bg-gray-50 p-1.5 border-t border-gray-200">
                                <button
                                    onClick={() => onAddItem(feature.id, sub.id)}
                                    className="w-full py-1 text-xs text-gray-500 hover:text-indigo-600 hover:bg-white border border-transparent hover:border-indigo-200 rounded transition-all flex items-center justify-center gap-1"
                                >
                                    <Plus size={12} /> Add Item
                                </button>
                            </div>

                        </div>
                    ))}

                    {/* Add Another Subfeature Button - Bottom of list */}
                    <button
                        onClick={() => onAddSubFeature(feature.id)}
                        className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all flex items-center justify-center gap-2 font-medium"
                    >
                        <Plus size={20} /> Add New Subfeature
                    </button>
                    </>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Spacer */}
      <div className="h-10"></div>
    </div>
  );
};

export default Spreadsheet;