import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  Timestamp,
  getDocs,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Subject } from '../types';

export interface SubjectInput {
  name: string;
  code?: string;
  credits?: number;
  status: 'pending' | 'in_progress' | 'approved';
  prerequisites?: string[];
  prerequisiteNames?: string[];
  semester?: number;
  year?: number;
}

// Get subjects collection reference for a user
const getSubjectsCollection = (userId: string) => {
  return collection(db, 'users', userId, 'subjects');
};

// Subscribe to subjects with real-time updates
export const subscribeToSubjects = (
  userId: string,
  onUpdate: (subjects: Subject[]) => void,
  onError: (error: Error) => void
) => {
  const subjectsRef = getSubjectsCollection(userId);
  const q = query(subjectsRef, orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const subjects: Subject[] = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          userId,
          name: data.name,
          code: data.code,
          credits: data.credits,
          status: data.status,
          prerequisites: data.prerequisites || [],
          semester: data.semester,
          year: data.year,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        };
      });
      onUpdate(subjects);
    },
    onError
  );
};

// Helper to remove undefined properties
const cleanUndefined = (obj: any) => {
  const newObj: any = {};
  Object.keys(obj).forEach(key => {
    if (obj[key] !== undefined) {
      newObj[key] = obj[key];
    }
  });
  return newObj;
};

// Add a new subject
export const addSubject = async (userId: string, subject: SubjectInput): Promise<string> => {
  const subjectsRef = getSubjectsCollection(userId);
  const now = Timestamp.now();

  const data = cleanUndefined({
    ...subject,
    prerequisites: subject.prerequisites || [],
    createdAt: now,
    updatedAt: now,
  });

  const docRef = await addDoc(subjectsRef, data);

  return docRef.id;
};

// Update an existing subject
export const updateSubject = async (
  userId: string,
  subjectId: string,
  updates: Partial<SubjectInput>
): Promise<void> => {
  const subjectRef = doc(db, 'users', userId, 'subjects', subjectId);

  const data = cleanUndefined({
    ...updates,
    updatedAt: Timestamp.now(),
  });

  await updateDoc(subjectRef, data);
};

// Delete a subject
export const deleteSubject = async (userId: string, subjectId: string): Promise<void> => {
  const subjectRef = doc(db, 'users', userId, 'subjects', subjectId);
  await deleteDoc(subjectRef);
};

// Delete all subjects for a user
export const deleteAllSubjects = async (userId: string): Promise<void> => {
  console.log('Deleting all subjects for user:', userId);
  const subjectsRef = getSubjectsCollection(userId);
  const snapshot = await getDocs(subjectsRef);
  
  console.log(`Found ${snapshot.size} subjects to delete`);

  if (snapshot.empty) return;

  const batchSize = 500;
  const chunks = [];
  let batch = writeBatch(db);
  let count = 0;

  snapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
    count++;

    if (count === batchSize) {
      chunks.push(batch.commit());
      batch = writeBatch(db);
      count = 0;
    }
  });

  if (count > 0) {
    chunks.push(batch.commit());
  }

  await Promise.all(chunks);
  console.log('All subjects deleted successfully');
};
