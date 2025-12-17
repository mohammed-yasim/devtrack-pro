import React, { useState, useEffect, useCallback } from 'react';
import { FeatureGroup, SubFeature, TrackedItem } from './types';
import { DEFAULT_FEATURE, DEFAULT_SUBFEATURE, DEFAULT_ITEM } from './constants';
import { saveToStorage, loadFromStorage, exportData, migrateFlatToFeatures } from './services/storageService';
import { analyzeProjectStatus, generateSampleData } from './services/geminiService';
import Toolbar from './components/Toolbar';
import Spreadsheet from './components/Spreadsheet';
import AIAssistant from './components/AIAssistant';

const App: React.FC = () => {
  const [features, setFeatures] = useState<FeatureGroup[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Load data on mount
  useEffect(() => {
    const data = loadFromStorage();
    if (data) {
      setFeatures(data);
    } else {
      // Start with one empty feature and one empty subfeature
      const initialSub: SubFeature = {
          ...DEFAULT_SUBFEATURE,
          id: crypto.randomUUID(),
          items: [{ ...DEFAULT_ITEM, id: crypto.randomUUID() }]
      };
      setFeatures([{ 
          ...DEFAULT_FEATURE, 
          id: crypto.randomUUID(), 
          subfeatures: [initialSub]
      }]);
    }
    setIsLoaded(true);
  }, []);

  // Save data on change
  useEffect(() => {
    if (isLoaded) {
      saveToStorage(features);
    }
  }, [features, isLoaded]);

  // --- Feature Actions ---

  const handleAddFeature = useCallback(() => {
    const newFeature: FeatureGroup = {
      ...DEFAULT_FEATURE,
      id: crypto.randomUUID(),
      subfeatures: [{
        ...DEFAULT_SUBFEATURE,
        id: crypto.randomUUID(),
        items: [{ ...DEFAULT_ITEM, id: crypto.randomUUID() }]
      }]
    };
    setFeatures(prev => [...prev, newFeature]);
  }, []);

  const handleUpdateFeatureName = useCallback((featureId: string, name: string) => {
    setFeatures(prev => prev.map(f => 
      f.id === featureId ? { ...f, name } : f
    ));
  }, []);

  const handleDeleteFeature = useCallback((featureId: string) => {
    if (window.confirm("Are you sure you want to delete this Feature and all its items?")) {
      setFeatures(prev => prev.filter(f => f.id !== featureId));
    }
  }, []);

  // --- SubFeature Actions ---

  const handleAddSubFeature = useCallback((featureId: string) => {
      setFeatures(prev => prev.map(f => {
          if (f.id !== featureId) return f;
          
          return {
              ...f,
              subfeatures: [...f.subfeatures, {
                  ...DEFAULT_SUBFEATURE,
                  id: crypto.randomUUID(),
                  items: [{ ...DEFAULT_ITEM, id: crypto.randomUUID() }]
              }]
          };
      }));
  }, []);

  const handleUpdateSubFeatureName = useCallback((featureId: string, subFeatureId: string, name: string) => {
      setFeatures(prev => prev.map(f => {
          if (f.id !== featureId) return f;
          return {
              ...f,
              subfeatures: f.subfeatures.map(s => 
                  s.id === subFeatureId ? { ...s, name } : s
              )
          };
      }));
  }, []);

  const handleDeleteSubFeature = useCallback((featureId: string, subFeatureId: string) => {
      if (window.confirm("Delete this subfeature and its items?")) {
        setFeatures(prev => prev.map(f => {
            if (f.id !== featureId) return f;
            return {
                ...f,
                subfeatures: f.subfeatures.filter(s => String(s.id) !== String(subFeatureId))
            };
        }));
      }
  }, []);


  // --- Item Actions ---

  const handleAddItem = useCallback((featureId: string, subFeatureId: string) => {
    setFeatures(prev => prev.map(f => {
      if (f.id !== featureId) return f;
      return {
        ...f,
        subfeatures: f.subfeatures.map(s => {
            if (s.id !== subFeatureId) return s;
            return {
                ...s,
                items: [...s.items, { ...DEFAULT_ITEM, id: crypto.randomUUID() }]
            };
        })
      };
    }));
  }, []);

  const handleUpdateItem = useCallback((featureId: string, subFeatureId: string, itemId: string, field: keyof TrackedItem, value: any) => {
    setFeatures(prev => prev.map(f => {
      if (f.id !== featureId) return f;
      return {
        ...f,
        subfeatures: f.subfeatures.map(s => {
            if (s.id !== subFeatureId) return s;
            return {
                ...s,
                items: s.items.map(item => 
                    item.id === itemId ? { ...item, [field]: value } : item
                )
            };
        })
      };
    }));
  }, []);

  const handleDeleteItem = useCallback((featureId: string, subFeatureId: string, itemId: string) => {
    setFeatures(prev => prev.map(f => {
        if (f.id !== featureId) return f;
        return {
          ...f,
          subfeatures: f.subfeatures.map(s => {
              if (s.id !== subFeatureId) return s;
              return {
                  ...s,
                  items: s.items.filter(item => item.id !== itemId)
              };
          })
        };
      }));
  }, []);

  const handleClearAll = useCallback(() => {
    const initialSub: SubFeature = {
        ...DEFAULT_SUBFEATURE,
        id: crypto.randomUUID(),
        items: []
    };
    setFeatures([{ 
        ...DEFAULT_FEATURE, 
        id: crypto.randomUUID(), 
        subfeatures: [initialSub]
    }]);
  }, []);

  const handleImport = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = e.target?.result as string;
        const data = JSON.parse(json);
        
        if (Array.isArray(data)) {
           // Basic check if it's new V3 format (has 'subfeatures')
           if (data.length > 0 && 'subfeatures' in data[0] && Array.isArray(data[0].subfeatures)) {
               // Validate IDs
               const validData = data.map((f: any) => ({
                   id: f.id || crypto.randomUUID(),
                   name: f.name || "",
                   subfeatures: Array.isArray(f.subfeatures) ? f.subfeatures.map((s:any) => ({
                       id: s.id || crypto.randomUUID(),
                       name: s.name || "",
                       items: Array.isArray(s.items) ? s.items.map((i:any) => ({
                           ...DEFAULT_ITEM,
                           ...i,
                           id: i.id || crypto.randomUUID()
                       })) : []
                   })) : []
               }));
               setFeatures(validData);
           } 
           // Old format (FeatureBlock or Flat List)
           else {
               const newFeatures = migrateFlatToFeatures(data);
               setFeatures(newFeatures);
           }
        } else {
          alert("Invalid file format. Expected a JSON array.");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse JSON file.");
      }
    };
    reader.readAsText(file);
  }, []);

  const handleAnalyze = useCallback(async () => {
    setShowAIModal(true);
    setIsAnalyzing(true);
    setAiAnalysis('');
    
    // Defer to allow UI to show modal
    setTimeout(async () => {
      const result = await analyzeProjectStatus(features);
      setAiAnalysis(result);
      setIsAnalyzing(false);
    }, 100);
  }, [features]);

  const handleGenerateData = useCallback(async () => {
    if(features.length > 0 && features.some(f => f.subfeatures.some(s => s.items.length > 0))) {
        if(!window.confirm("This will append new sample data. Continue?")) return;
    }
    
    setIsGenerating(true);
    const newFeatures = await generateSampleData();
    if (newFeatures.length > 0) {
       setFeatures(prev => {
         // If start with empty placeholder, replace it
         if (prev.length === 1 && !prev[0].name && prev[0].subfeatures.length === 1 && !prev[0].subfeatures[0].name && prev[0].subfeatures[0].items.length === 0) {
           return newFeatures;
         }
         return [...prev, ...newFeatures];
       });
    } else {
       alert("Failed to generate data. Please check your API Key configuration.");
    }
    setIsGenerating(false);
  }, [features]);

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Toolbar 
        onAddFeature={handleAddFeature}
        onClearAll={handleClearAll}
        onExport={() => exportData(features)}
        onImport={handleImport}
        onAnalyze={handleAnalyze}
        onGenerate={handleGenerateData}
        isGenerating={isGenerating}
      />
      
      <main className="flex-1 overflow-hidden flex flex-col relative">
        <Spreadsheet 
          features={features}
          onUpdateFeatureName={handleUpdateFeatureName}
          onDeleteFeature={handleDeleteFeature}
          onAddSubFeature={handleAddSubFeature}
          onUpdateSubFeatureName={handleUpdateSubFeatureName}
          onDeleteSubFeature={handleDeleteSubFeature}
          onAddItem={handleAddItem}
          onUpdateItem={handleUpdateItem}
          onDeleteItem={handleDeleteItem}
        />
      </main>

      <AIAssistant 
        isOpen={showAIModal}
        onClose={() => setShowAIModal(false)}
        analysis={aiAnalysis}
        isLoading={isAnalyzing}
      />
    </div>
  );
};

export default App;