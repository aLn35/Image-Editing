export interface ImageState {
  id: string;
  originalUrl: string;
  currentUrl: string;
  history: string[];
  historyIndex: number;
  fileName: string;
  width: number;
  height: number;
}

export interface EditOperation {
  type: string;
  params: Record<string, any>;
  timestamp: number;
}

export type ToolType = 
  | 'select'
  | 'geometric'
  | 'color'
  | 'filters'
  | 'morphology'
  | 'enhancement'
  | 'frequency'
  | 'drawing'
  | 'ai'
  | 'style';

export type StyleType = 'impressionist' | 'watercolor' | 'oil-painting' | 'sketch' | 'pop-art' | 'abstract';
