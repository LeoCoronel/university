import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import {
  subscribeToSubjects,
  addSubject as addSubjectService,
  updateSubject as updateSubjectService,
  deleteSubject as deleteSubjectService,
  deleteAllSubjects as deleteAllSubjectsService,
  type SubjectInput,
} from '../services/subjectService';
import type { Subject } from '../types';

export function useSubjects() {
  const { currentUser } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) {
      setSubjects([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToSubjects(
      currentUser.uid,
      (updatedSubjects) => {
        setSubjects(updatedSubjects);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Error fetching subjects:', err);
        setError('Error al cargar las materias');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  const addSubject = async (subject: SubjectInput): Promise<string> => {
    if (!currentUser) throw new Error('Usuario no autenticado');
    
    try {
      const id = await addSubjectService(currentUser.uid, subject);
      return id;
    } catch (err) {
      console.error('Error adding subject:', err);
      setError('Error al agregar la materia');
      throw err;
    }
  };

  const updateSubject = async (subjectId: string, updates: Partial<SubjectInput>): Promise<void> => {
    if (!currentUser) throw new Error('Usuario no autenticado');
    
    try {
      await updateSubjectService(currentUser.uid, subjectId, updates);
    } catch (err) {
      console.error('Error updating subject:', err);
      throw new Error('Error al actualizar la materia');
    }
  };

  const deleteSubject = async (subjectId: string): Promise<void> => {
    if (!currentUser) throw new Error('Usuario no autenticado');
    
    try {
      await deleteSubjectService(currentUser.uid, subjectId);
    } catch (err) {
      console.error('Error deleting subject:', err);
      throw new Error('Error al eliminar la materia');
    }
  };

  const deleteAllSubjects = async (): Promise<void> => {
    if (!currentUser) throw new Error('Usuario no autenticado');
    
    try {
      await deleteAllSubjectsService(currentUser.uid);
    } catch (err) {
      console.error('Error deleting all subjects:', err);
      throw new Error('Error al eliminar todas las materias');
    }
  };

  return {
    subjects,
    loading,
    error,
    addSubject,
    updateSubject,
    deleteSubject,
    deleteAllSubjects,
  };
}
