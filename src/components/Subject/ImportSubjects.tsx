import { useState } from 'react';
import { Upload, AlertCircle, CheckCircle } from 'lucide-react';
import { UNSAM_SUBJECTS } from '../../data/curriculum';
import type { SubjectInput } from '../../services/subjectService';

interface ImportSubjectsProps {
    onImport: (subjects: SubjectInput[]) => Promise<void>;
    onClose: () => void;
}

export function ImportSubjects({ onImport, onClose }: ImportSubjectsProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleImport = async () => {
        try {
            setError('');
            setLoading(true);

            const subjectsToImport: SubjectInput[] = UNSAM_SUBJECTS.map((subject) => ({
                name: subject.name,
                credits: subject.credits,
                status: 'pending' as const,
                prerequisites: [],
                semester: subject.semester,
                year: subject.year,
            }));

            await onImport(subjectsToImport);
            setSuccess(true);

            setTimeout(() => {
                onClose();
            }, 1500);
        } catch (err: any) {
            setError(err.message || 'Error al importar las materias');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20 w-full max-w-md">
                <h2 className="text-2xl font-bold text-white mb-4">Importar Plan de Estudios</h2>

                {!success ? (
                    <>
                        <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4 mb-6">
                            <p className="text-blue-200 text-sm mb-3">
                                Se importarán <strong>{UNSAM_SUBJECTS.length} materias</strong> del plan de estudios de Ingeniería de Software - UNSAM.
                            </p>
                            <ul className="text-blue-200 text-sm space-y-1 list-disc list-inside">
                                <li>Todas las materias se marcarán como "Pendiente"</li>
                                <li>Podrás editar cada materia después</li>
                                <li>Podrás agregar correlativas manualmente</li>
                            </ul>
                        </div>

                        {error && (
                            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-4 flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                <p className="text-red-200 text-sm">{error}</p>
                            </div>
                        )}

                        <div className="flex gap-3">
                            <button
                                onClick={onClose}
                                className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-lg transition border border-white/10"
                                disabled={loading}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleImport}
                                disabled={loading}
                                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Importando...
                                    </>
                                ) : (
                                    <>
                                        <Upload className="w-5 h-5" />
                                        Importar {UNSAM_SUBJECTS.length} materias
                                    </>
                                )}
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="text-center py-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/20 rounded-full mb-4">
                            <CheckCircle className="w-10 h-10 text-green-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">¡Importación exitosa!</h3>
                        <p className="text-gray-300">
                            Se importaron {UNSAM_SUBJECTS.length} materias correctamente
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
