import { ColumnDefinition, StatusType, TrackedItem, FeatureGroup, SubFeature } from './types';

export const STATUS_OPTIONS: StatusType[] = [
  'Not Started',
  'In Progress',
  'Blocked',
  'Dev Complete',
  'Ready for QA',
  'QA Passed',
  'Production'
];

export const STATUS_COLORS: Record<StatusType, string> = {
  'Not Started': 'bg-gray-100 text-gray-800 border-gray-200',
  'In Progress': 'bg-blue-100 text-blue-800 border-blue-200',
  'Blocked': 'bg-red-100 text-red-800 border-red-200',
  'Dev Complete': 'bg-indigo-100 text-indigo-800 border-indigo-200',
  'Ready for QA': 'bg-yellow-100 text-yellow-800 border-yellow-200',
  'QA Passed': 'bg-green-100 text-green-800 border-green-200',
  'Production': 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

export const COLUMNS: ColumnDefinition[] = [
  { key: 'item', label: 'Functionality', width: 'w-1/4 min-w-[200px]', type: 'text' },
  { key: 'overallStatus', label: 'Status', width: 'w-[140px]', type: 'status' },
  { key: 'devStatus', label: 'Development', width: 'w-[140px]', type: 'status' },
  { key: 'testStatus', label: 'Test', width: 'w-[140px]', type: 'status' },
  { key: 'qaStatus', label: 'QA', width: 'w-[140px]', type: 'status' },
  { key: 'prodStatus', label: 'Production', width: 'w-[140px]', type: 'status' },
  { key: 'remarks', label: 'Remark', width: 'w-auto flex-1', type: 'text' },
];

export const DEFAULT_ITEM: Omit<TrackedItem, 'id'> = {
  item: '',
  overallStatus: 'Not Started',
  devStatus: 'Not Started',
  testStatus: 'Not Started',
  qaStatus: 'Not Started',
  prodStatus: 'Not Started',
  remarks: '',
};

export const DEFAULT_SUBFEATURE: Omit<SubFeature, 'id'> = {
  name: '',
  items: []
};

export const DEFAULT_FEATURE: Omit<FeatureGroup, 'id'> = {
  name: '',
  subfeatures: []
};