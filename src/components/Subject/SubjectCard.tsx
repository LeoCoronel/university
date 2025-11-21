import { useState } from 'react';
import { Edit2, Trash2, BookOpen, Award, CheckCircle, Lock, Unlock, AlertCircle } from 'lucide-react';
import type { Subject } from '../../types';
import { getSubjectStatus } from '../../utils/subjectUtils';

interface SubjectCardProps {
    subject: Subject;
    allSubjects: Subject[];
    onEdit: (subject: Subject) => void;
    onDelete: (subjectId: string) => void;
    onApprove?: (subjectId: string) => void;
}

const statusConfig = {
    pending: {
        label: 'Pendiente',
        color: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
        icon: BookOpen,
    },
    in_progress: {
        label: 'Cursando',
        color: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        icon: BookOpen,
    },
    approved: {
        label: 'Aprobada',
        color: 'bg-green-500/20 text-green-300 border-green-500/30',
        icon: Award,
    },
    available: {
        label: 'Disponible',
        color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        icon: Unlock,
    },
    blocked: {
        label: 'Bloqueada',
        color: 'bg-red-500/10 text-red-300 border-red-500/20',
        icon: Lock,
    },
};

export function SubjectCard({ subject, allSubjects, onEdit, onDelete, onApprove }: SubjectCardProps) {
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const derivedStatus = getSubjectStatus(subject, allSubjects);
    const config = statusConfig[derivedStatus];
    const Icon = config.icon;

    const handleDelete = () => {
        onDelete(subject.id);
        setShowDeleteConfirm(false);
    };

    const handleApprove = () => {
        if (onApprove) {
            onApprove(subject.id);
        }
    };

    const getSemesterText = () => {
        if (subject.semester === 0) return 'Anual';
        if (subject.semester) return `${subject.semester}° Cuatr.`;
        return null;
    };

    const getPrerequisiteNames = () => {
        if (!subject.prerequisites || subject.prerequisites.length === 0) return [];
        return subject.prerequisites.map(id => {
            const prereq = allSubjects.find(s => s.id === id);
            return prereq ? prereq.name : 'Desconocida';
        });
    };

    const prerequisiteNames = getPrerequisiteNames();

    return (
        <>
            <div className={`backdrop-blur-lg rounded-xl shadow-lg p-5 border transition-all hover:shadow-xl ${derivedStatus === 'blocked'
                    ? 'bg-gray-900/40 border-white/10 opacity-80'
                    : 'bg-white/10 border-white/20 hover:border-white/30'
                }`}>
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3 flex-1">
                        <div className={`p-2 rounded-lg ${derivedStatus === 'blocked'
                                ? 'bg-gray-700'
                                : 'bg-gradient-to-br from-blue-500 to-purple-600'
                            }`}>
                            <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className={`text-lg font-semibold mb-1 truncate ${derivedStatus === 'blocked' ? 'text-gray-400' : 'text-white'
                                }`}>
                                {subject.name}
                            </h3>
                            {subject.code && (
                                <p className="text-sm text-gray-500">Código: {subject.code}</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 mb-4 flex-wrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${config.color}`}>
                        {config.label}
                    </span>
                    {subject.credits && (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            {subject.credits} créditos
                        </span>
                    )}
                    {subject.year && (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                            {subject.year}° Año
                        </span>
                    )}
                    {getSemesterText() && (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                            {getSemesterText()}
                        </span>
                    )}
                </div>

                {prerequisiteNames.length > 0 && (
                    <div className="mb-4 p-3 bg-black/20 rounded-lg border border-white/5">
                        <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            Correlativas:
                        </p>
                        <div className="flex flex-wrap gap-1">
                            {prerequisiteNames.map((name, index) => (
                                <span key={index} className="text-xs text-gray-300 bg-white/5 px-2 py-0.5 rounded border border-white/10">
                                    {name}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                <div className="flex gap-2">
                    {derivedStatus === 'available' && onApprove && (
                        <button
                            onClick={handleApprove}
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 hover:text-green-200 rounded-lg transition border border-green-500/30"
                            title="Aprobar materia"
                        >
                            <CheckCircle className="w-4 h-4" />
                            Aprobar
                        </button>
                    )}
                    <button
                        onClick={() => onEdit(subject)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 hover:text-blue-200 rounded-lg transition border border-blue-500/30"
                    >
                        <Edit2 className="w-4 h-4" />
                        Editar
                    </button>
                    <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 hover:text-red-200 rounded-lg transition border border-red-500/30"
                    >
                        <Trash2 className="w-4 h-4" />
                        Eliminar
                    </button>
                </div>
            </div>

            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20 w-full max-w-sm">
                        <h3 className="text-xl font-bold text-white mb-3">¿Eliminar materia?</h3>
                        <p className="text-gray-300 mb-6">
                            ¿Estás seguro de que quieres eliminar <strong>{subject.name}</strong>? Esta acción no se puede deshacer.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-lg transition border border-white/10"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleDelete}
                                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition shadow-lg"
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
