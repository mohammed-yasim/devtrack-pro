import { SpreadsheetData, TrackedItem, FeatureGroup, SubFeature } from '../types';

const STORAGE_KEY = 'devtrack_pro_data_v3';

export const saveToStorage = (features: FeatureGroup[]): void => {
  try {
    const data: SpreadsheetData = {
      lastModified: Date.now(),
      features,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save to local storage', error);
  }
};

export const loadFromStorage = (): FeatureGroup[] | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    
    const data = JSON.parse(raw);

    // Migration Check: Check if it's the old 'blocks' format (v2)
    if (data.blocks && Array.isArray(data.blocks)) {
        return migrateBlocksToFeatures(data.blocks);
    }
    
    // Normal load (v3)
    if (data.features && Array.isArray(data.features)) {
        return data.features;
    }

    return null;
  } catch (error) {
    console.error('Failed to load from local storage', error);
    return null;
  }
};

export const exportData = (features: FeatureGroup[]) => {
  const dataStr = JSON.stringify(features, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
  
  const exportFileDefaultName = `feature_tracker_${new Date().toISOString().slice(0, 10)}.json`;

  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', exportFileDefaultName);
  linkElement.click();
};

// Migrate from V2 (FeatureBlock[]) to V3 (FeatureGroup[])
// V2: [{feature: "A", subfeature: "X", items: []}, {feature: "A", subfeature: "Y", items: []}]
// V3: [{name: "A", subfeatures: [{name: "X", items: []}, {name: "Y", items: []}]}]
const migrateBlocksToFeatures = (blocks: any[]): FeatureGroup[] => {
  const featureMap = new Map<string, Map<string, TrackedItem[]>>();

  blocks.forEach(block => {
    const fName = block.feature || "General";
    const sName = block.subfeature || "General";
    
    if (!featureMap.has(fName)) {
        featureMap.set(fName, new Map());
    }
    const subMap = featureMap.get(fName)!;
    
    if (!subMap.has(sName)) {
        subMap.set(sName, []);
    }
    
    // Add existing items
    const existingItems = Array.isArray(block.items) ? block.items : [];
    subMap.get(sName)!.push(...existingItems);
  });

  return Array.from(featureMap.entries()).map(([fName, subMap]) => ({
    id: crypto.randomUUID(),
    name: fName,
    subfeatures: Array.from(subMap.entries()).map(([sName, items]) => ({
      id: crypto.randomUUID(),
      name: sName,
      items: items.map(i => ({...i, id: i.id || crypto.randomUUID()})) // Ensure IDs
    }))
  }));
};

// Helper for migrating completely flat lists from CSV/basic JSON imports
export const migrateFlatToFeatures = (flatItems: any[]): FeatureGroup[] => {
    const featureMap = new Map<string, Map<string, TrackedItem[]>>();
  
    flatItems.forEach(item => {
      const fName = item.feature || "General";
      const sName = item.subfeature || "General";
      
      if (!featureMap.has(fName)) featureMap.set(fName, new Map());
      const subMap = featureMap.get(fName)!;
      
      if (!subMap.has(sName)) subMap.set(sName, []);
      
      // Create new clean item
      const newItem: TrackedItem = {
        id: item.id || crypto.randomUUID(),
        item: item.item || "",
        overallStatus: item.overallStatus || "Not Started",
        devStatus: item.devStatus || "Not Started",
        testStatus: item.testStatus || "Not Started",
        qaStatus: item.qaStatus || "Not Started",
        prodStatus: item.prodStatus || "Not Started",
        remarks: item.remarks || ""
      };
  
      subMap.get(sName)!.push(newItem);
    });
  
    return Array.from(featureMap.entries()).map(([fName, subMap]) => ({
      id: crypto.randomUUID(),
      name: fName,
      subfeatures: Array.from(subMap.entries()).map(([sName, items]) => ({
        id: crypto.randomUUID(),
        name: sName,
        items
      }))
    }));
  };