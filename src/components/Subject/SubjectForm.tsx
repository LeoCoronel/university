import { useState, type FormEvent, useMemo } from 'react';
import { X, Save, AlertCircle, Search } from 'lucide-react';
import type { SubjectInput } from '../../services/subjectService';
import type { Subject } from '../../types';
import { canAddPrerequisite } from '../../utils/subjectUtils';

interface SubjectFormProps {
    onSubmit: (subject: SubjectInput) => Promise<void>;
    onCancel: () => void;
    initialData?: Subject;
    allSubjects: Subject[];
}

export function SubjectForm({ onSubmit, onCancel, initialData, allSubjects }: SubjectFormProps) {
    const [name, setName] = useState(initialData?.name || '');
    const [year, setYear] = useState(initialData?.year?.toString() || '');
    const [credits, setCredits] = useState(initialData?.credits?.toString() || '');
    const [status, setStatus] = useState<'pending' | 'in_progress' | 'approved'>(
        initialData?.status || 'pending'
    );
    const [semester, setSemester] = useState(
        initialData?.semester !== undefined ? initialData.semester.toString() : ''
    );
    const [prerequisites, setPrerequisites] = useState<string[]>(
        initialData?.prerequisites || []
    );
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Filter available subjects for prerequisites
    const availablePrerequisites = useMemo(() => {
        return allSubjects
            .filter(subject => {
                // Cannot be prerequisite of itself
                if (initialData && subject.id === initialData.id) return false;

                // Filter by search term
                if (searchTerm && !subject.name.toLowerCase().includes(searchTerm.toLowerCase())) {
                    return false;
                }

                // Check for circular dependencies if we are editing
                if (initialData) {
                    return canAddPrerequisite(initialData.id, subject.id, allSubjects);
                }

                return true;
            })
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [allSubjects, initialData, searchTerm]);

    const togglePrerequisite = (subjectId: string) => {
        setPrerequisites(prev =>
            prev.includes(subjectId)
                ? prev.filter(id => id !== subjectId)
                : [...prev, subjectId]
        );
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            setError('El nombre de la materia es obligatorio');
            return;
        }

        try {
            setError('');
            setLoading(true);

            // Sanitize input data
            const subjectData: SubjectInput = {
                name: name.trim(),
                status,
                // Convert empty strings or undefined to null for optional fields
                year: year ? parseInt(year) : undefined,
                credits: credits ? parseInt(credits) : undefined,
                semester: semester !== '' ? parseInt(semester) : undefined,
                prerequisites,
            };

            // Remove undefined keys to avoid Firestore errors if it doesn't like undefined
            Object.keys(subjectData).forEach(key => {
                if (subjectData[key as keyof SubjectInput] === undefined) {
                    delete subjectData[key as keyof SubjectInput];
                }
            });

            await onSubmit(subjectData);
            onCancel();
        } catch (err: any) {
            console.error('Error saving subject:', err);
            setError(err.message || 'Error al guardar la materia');
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">
                        {initialData ? 'Editar Materia' : 'Nueva Materia'}
                    </h2>
                    <button
                        onClick={onCancel}
                        className="text-gray-300 hover:text-white transition"
                        disabled={loading}
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 flex items-start gap-2">
                            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                            <p className="text-red-200 text-sm">{error}</p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-200 mb-1">
                                    Nombre <span className="text-red-400">*</span>
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                    placeholder="Ej: Algoritmos y Estructuras de Datos"
                                    disabled={loading}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="year" className="block text-sm font-medium text-gray-200 mb-1">
                                        Año
                                    </label>
                                    <input
                                        id="year"
                                        type="number"
                                        min="1"
                                        max="5"
                                        value={year}
                                        onChange={(e) => setYear(e.target.value)}
                                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                        placeholder="Ej: 1"
                                        disabled={loading}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="credits" className="block text-sm font-medium text-gray-200 mb-1">
                                        Créditos
                                    </label>
                                    <input
                                        id="credits"
                                        type="number"
                                        min="0"
                                        value={credits}
                                        onChange={(e) => setCredits(e.target.value)}
                                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                        placeholder="Ej: 6"
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="status" className="block text-sm font-medium text-gray-200 mb-1">
                                        Estado
                                    </label>
                                    <select
                                        id="status"
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value as any)}
                                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                        disabled={loading}
                                    >
                                        <option value="pending">Pendiente</option>
                                        <option value="in_progress">Cursando</option>
                                        <option value="approved">Aprobada</option>
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="semester" className="block text-sm font-medium text-gray-200 mb-1">
                                        Cuatrimestre
                                    </label>
                                    <select
                                        id="semester"
                                        value={semester}
                                        onChange={(e) => setSemester(e.target.value)}
                                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                        disabled={loading}
                                    >
                                        <option value="">Seleccionar...</option>
                                        <option value="0">Anual</option>
                                        <option value="1">1° Cuatrimestre</option>
                                        <option value="2">2° Cuatrimestre</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-200 mb-1">
                                Correlativas
                            </label>

                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Buscar materias..."
                                    className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm"
                                />
                            </div>

                            <div className="bg-white/5 border border-white/10 rounded-lg h-[280px] overflow-y-auto p-2 space-y-1 custom-scrollbar">
                                {availablePrerequisites.length > 0 ? (
                                    availablePrerequisites.map(subject => (
                                        <div
                                            key={subject.id}
                                            onClick={() => togglePrerequisite(subject.id)}
                                            className={`flex items-center p-2 rounded-md cursor-pointer transition ${prerequisites.includes(subject.id)
                                                ? 'bg-blue-500/20 border border-blue-500/30'
                                                : 'hover:bg-white/5 border border-transparent'
                                                }`}
                                        >
                                            <div className={`w-4 h-4 rounded border flex items-center justify-center mr-3 transition ${prerequisites.includes(subject.id)
                                                ? 'bg-blue-500 border-blue-500'
                                                : 'border-gray-500'
                                                }`}>
                                                {prerequisites.includes(subject.id) && (
                                                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                )}
                                            </div>
                                            <span className={`text-sm ${prerequisites.includes(subject.id) ? 'text-white' : 'text-gray-300'
                                                }`}>
                                                {subject.name}
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center text-gray-500 py-8 text-sm">
                                        No se encontraron materias
                                    </div>
                                )}
                            </div>
                            <p className="text-xs text-gray-400">
                                Selecciona las materias que se deben aprobar antes de cursar esta.
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-white/10">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-lg transition border border-white/10"
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30"
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Guardando...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5" />
                                    Guardar
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
