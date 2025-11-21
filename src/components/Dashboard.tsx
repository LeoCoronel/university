import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSubjects } from '../hooks/useSubjects';
import { LogOut, Plus, GraduationCap, Upload, FileText, Trash2 } from 'lucide-react';
import { SubjectList } from './Subject/SubjectList';
import { SubjectForm } from './Subject/SubjectForm';
import { ImportSubjects } from './Subject/ImportSubjects';
import { CustomImport } from './Subject/CustomImport';
import type { Subject } from '../types';
import type { SubjectInput } from '../services/subjectService';

export function Dashboard() {
    const { currentUser, logout } = useAuth();
    const { subjects, loading, addSubject, updateSubject, deleteSubject, deleteAllSubjects } = useSubjects();
    const [showForm, setShowForm] = useState(false);
    const [showImport, setShowImport] = useState(false);
    const [showCustomImport, setShowCustomImport] = useState(false);
    const [editingSubject, setEditingSubject] = useState<Subject | undefined>();

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };

    const handleAddSubject = () => {
        setEditingSubject(undefined);
        setShowForm(true);
    };

    const handleEditSubject = (subject: Subject) => {
        setEditingSubject(subject);
        setShowForm(true);
    };

    const handleSubmitSubject = async (subjectData: SubjectInput) => {
        if (editingSubject) {
            await updateSubject(editingSubject.id, subjectData);
        } else {
            await addSubject(subjectData);
        }
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingSubject(undefined);
    };

    const handleImportSubjects = async (subjectsToImport: SubjectInput[]) => {
        try {
            // Create a map of existing subjects Name -> ID
            const nameToId = new Map<string, string>();
            subjects.forEach(s => nameToId.set(s.name.toLowerCase().trim(), s.id));

            // First pass: Add all subjects
            const addedSubjects: { id: string; input: SubjectInput }[] = [];

            for (const subject of subjectsToImport) {
                const { prerequisiteNames, ...subjectData } = subject;
                const id = await addSubject(subjectData);

                nameToId.set(subject.name.toLowerCase().trim(), id);
                addedSubjects.push({ id, input: subject });
            }

            // Second pass: Update prerequisites
            for (const { id, input } of addedSubjects) {
                if (input.prerequisiteNames && input.prerequisiteNames.length > 0) {
                    const prerequisiteIds: string[] = [];

                    for (const name of input.prerequisiteNames) {
                        const prereqId = nameToId.get(name.toLowerCase().trim());
                        if (prereqId) {
                            prerequisiteIds.push(prereqId);
                        } else {
                            console.warn(`Prerequisite not found: ${name}`);
                        }
                    }

                    if (prerequisiteIds.length > 0) {
                        await updateSubject(id, { prerequisites: prerequisiteIds });
                    }
                }
            }

            setShowImport(false);
            setShowCustomImport(false);
        } catch (error) {
            console.error('Error importing subjects:', error);
            alert('Hubo un error al importar las materias');
        }
    };

    const handleApproveSubject = async (subjectId: string) => {
        await updateSubject(subjectId, { status: 'approved' });
    };

    const handleDeleteAll = async () => {
        if (window.confirm('¿Estás seguro de que quieres eliminar TODAS las materias? Esta acción no se puede deshacer.')) {
            try {
                await deleteAllSubjects();
            } catch (err) {
                console.error(err);
                alert('Error al eliminar las materias');
            }
        }
    };

    // Calculate stats
    const stats = {
        total: subjects.length,
        inProgress: subjects.filter((s) => s.status === 'in_progress').length,
        approved: subjects.filter((s) => s.status === 'approved').length,
        pending: subjects.filter((s) => s.status === 'pending').length,
    };

    return (
        <div className="min-h-screen p-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <header className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20 mb-6">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-xl">
                                <GraduationCap className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-white">University Tracker</h1>
                                <p className="text-gray-300 text-sm">{currentUser?.email}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                            {subjects.length === 0 && (
                                <>
                                    <button
                                        onClick={() => setShowImport(true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white font-semibold rounded-lg transition shadow-lg shadow-green-500/30"
                                    >
                                        <Upload className="w-5 h-5" />
                                        Plan UNSAM
                                    </button>
                                    <button
                                        onClick={() => setShowCustomImport(true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-lg transition shadow-lg shadow-purple-500/30"
                                    >
                                        <FileText className="w-5 h-5" />
                                        Importar
                                    </button>
                                </>
                            )}
                            <button
                                onClick={handleAddSubject}
                                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-lg transition shadow-lg shadow-blue-500/30"
                            >
                                <Plus className="w-5 h-5" />
                                Agregar
                            </button>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 hover:text-red-200 rounded-lg transition border border-red-500/30"
                            >
                                <LogOut className="w-5 h-5" />
                                Salir
                            </button>
                        </div>
                    </div>

                    {/* Stats */}
                    {stats.total > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                            <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                                <p className="text-gray-400 text-sm mb-1">Total</p>
                                <p className="text-2xl font-bold text-white">{stats.total}</p>
                            </div>
                            <div className="bg-blue-500/10 rounded-lg p-4 border border-blue-500/20">
                                <p className="text-blue-300 text-sm mb-1">Cursando</p>
                                <p className="text-2xl font-bold text-blue-200">{stats.inProgress}</p>
                            </div>
                            <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/20">
                                <p className="text-green-300 text-sm mb-1">Aprobadas</p>
                                <p className="text-2xl font-bold text-green-200">{stats.approved}</p>
                            </div>
                            <div className="bg-gray-500/10 rounded-lg p-4 border border-gray-500/20">
                                <p className="text-gray-300 text-sm mb-1">Pendientes</p>
                                <p className="text-2xl font-bold text-gray-200">{stats.pending}</p>
                            </div>
                        </div>
                    )}
                </header>

                {/* Main Content */}
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
                    <SubjectList
                        subjects={subjects}
                        loading={loading}
                        onEdit={handleEditSubject}
                        onDelete={deleteSubject}
                        onApprove={handleApproveSubject}
                    />

                    {subjects.length > 0 && (
                        <div className="mt-8 flex justify-center border-t border-white/10 pt-8">
                            <button
                                onClick={handleDeleteAll}
                                className="text-red-400/60 hover:text-red-400 text-xs transition-colors flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-red-500/10"
                            >
                                <Trash2 className="w-3 h-3" />
                                Eliminar todas las materias
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Subject Form Modal */}
            {showForm && (
                <SubjectForm
                    onSubmit={handleSubmitSubject}
                    onCancel={handleCloseForm}
                    initialData={editingSubject}
                    allSubjects={subjects}
                />
            )}

            {/* Import Subjects Modal */}
            {showImport && (
                <ImportSubjects
                    onImport={handleImportSubjects}
                    onClose={() => setShowImport(false)}
                />
            )}

            {/* Custom Import Modal */}
            {showCustomImport && (
                <CustomImport
                    onImport={handleImportSubjects}
                    onClose={() => setShowCustomImport(false)}
                />
            )}
        </div>
    );
}
