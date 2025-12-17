export type StatusType = 
  | 'Not Started' 
  | 'In Progress' 
  | 'Blocked' 
  | 'Dev Complete' 
  | 'Ready for QA' 
  | 'QA Passed' 
  | 'Production';

export interface TrackedItem {
  id: string;
  item: string; // The functionality description
  overallStatus: StatusType;
  devStatus: StatusType;
  testStatus: StatusType;
  qaStatus: StatusType;
  prodStatus: StatusType;
  remarks: string;
}

export interface SubFeature {
  id: string;
  name: string;
  items: TrackedItem[];
}

export interface FeatureGroup {
  id: string;
  name: string;
  subfeatures: SubFeature[];
}

export interface SpreadsheetData {
  lastModified: number;
  features: FeatureGroup[];
}

export interface ColumnDefinition {
  key: keyof TrackedItem;
  label: string;
  width: string;
  type: 'text' | 'status' | 'actions';
}