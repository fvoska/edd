export enum DocStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  READY = 'READY',
  ERROR = 'ERROR',
}

export type SourceType = 'pdf' | 'article' | 'guideline' | 'embedded_reference';

export interface KnowledgeDocument {
  id: string;
  title: string;
  filename: string;
  sourceType: SourceType;
  sourceUrl: string | null;
  s3Key: string;
  factorIds: string[];
  status: DocStatus;
  chunkCount: number;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}
