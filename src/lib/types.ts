import { Timestamp } from 'firebase/firestore';

export type TranscriptionItem = {
  id: string;
  text: string;
};

export type Project = {
  id: string;
  userId: string;
  name: string;
  fileName: string;
  originalChat: string;
  transcriptions: TranscriptionItem[];
  analysisResult: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
