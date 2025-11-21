export interface Subject {
  id: string;
  userId: string;
  name: string;
  code?: string;
  credits?: number;
  status: 'pending' | 'in_progress' | 'approved';
  prerequisites: string[]; // Array of Subject IDs
  semester?: number;
  year?: number; // Academic year (1, 2, 3, 4)
  createdAt: Date;
  updatedAt: Date;
}

// Derived state for UI
export type SubjectStatus = Subject['status'] | 'available' | 'blocked';
