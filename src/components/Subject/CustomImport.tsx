import { useState } from 'react';
import { FileText, AlertCircle, CheckCircle, Info } from 'lucide-react';
import type { SubjectInput } from '../../services/subjectService';

interface CustomImportProps {
    onImport: (subjects: SubjectInput[]) => Promise<void>;
    onClose: () => void;
}

export function CustomImport({ onImport, onClose }: CustomImportProps) {
    const [textInput, setTextInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [previewSubjects, setPreviewSubjects] = useState<SubjectInput[]>([]);

    const parseSubjects = (text: string): SubjectInput[] => {
        const lines = text.split('\n').filter(line => line.trim());
        const subjects: SubjectInput[] = [];

        for (const line of lines) {
            // Try different separators: tab, comma, semicolon, pipe
            // Do NOT filter empty strings to preserve positional arguments
            const parts = line.split(/[\t,;|]/).map(p => p.trim());

            if (parts.length === 0 || !parts[0]) continue;

            // First part is always the name
            const name = parts[0];
            let credits: number | undefined;
            let year: number | undefined;
            let semester: number | undefined;

            // Try positional parsing (Name, Credits, Year, Semester)
            if (parts.length >= 2) {
                // Check if second part is credits
                if (/^\d+$/.test(parts[1])) {
                    credits = parseInt(parts[1]);
                }
            }

            if (parts.length >= 3) {
                // Check if third part is year
                if (/^\d+$/.test(parts[2])) {
                    year = parseInt(parts[2]);
                }
            }

            if (parts.length >= 4) {
                // Check if fourth part is semester
                const semPart = parts[3];
                if (semPart.toLowerCase().includes('anual')) {
                    semester = 0;
                } else if (/^\d+$/.test(semPart)) {
                    semester = parseInt(semPart);
                }
            }

            let prerequisiteNames: string[] = [];
            if (parts.length >= 5) {
                // Check if fifth part is prerequisites (separated by -)
                const prereqPart = parts[4];
                if (prereqPart) {
                    prerequisiteNames = prereqPart.split('-').map(p => p.trim()).filter(p => p);
                }
            }

            subjects.push({
                name,
                credits,
                year,
                semester,
                status: 'pending',
                prerequisites: [],
                prerequisiteNames,
            });
        }

        return subjects;
    };

    const handlePreview = () => {
        try {
            setError('');
            const parsed = parseSubjects(textInput);

            if (parsed.length === 0) {
                setError('No se pudieron detectar materias. Asegúrate de que cada línea tenga al menos el nombre de la materia.');
                return;
            }

            setPreviewSubjects(parsed);
        } catch (err: any) {
            setError('Error al procesar el texto. Verifica el formato.');
        }
    };

    const handleImport = async () => {
        try {
            setError('');
            setLoading(true);

            if (previewSubjects.length === 0) {
                setError('No hay materias para importar');
                return;
            }

            await onImport(previewSubjects);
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
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20 w-full max-w-2xl my-8">
                <h2 className="text-2xl font-bold text-white mb-4">Importación Personalizada</h2>

                {!success ? (
                    <>
                        {previewSubjects.length === 0 ? (
                            <>
                                <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4 mb-4">
                                    <div className="flex items-start gap-3">
                                        <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                                        <div className="text-blue-200 text-sm space-y-2">
                                            <p><strong>Formatos aceptados:</strong></p>
                                            <ul className="list-disc list-inside space-y-1 ml-2">
                                                <li>Una materia por línea</li>
                                                <li>Separado por: comas, tabulaciones, punto y coma, o pipes (|)</li>
                                                <li>Orden: <code className="bg-blue-500/30 px-1 rounded">Nombre (obligatorio), Créditos, Año, Cuatrimestre, Correlativas (opcionales)</code></li>
                                                <li>Para omitir un dato, deja el espacio vacío entre comas</li>
                                                <li>Para múltiples correlativas, sepáralas con guiones (-)</li>
                                            </ul>
                                            <p className="mt-2"><strong>Ejemplo:</strong></p>
                                            <code className="block bg-blue-500/30 p-2 rounded text-xs mt-1">
                                                Programación I, 4, 1, 1<br />
                                                Programación II, 4, 1, 2, Programación I<br />
                                                Inglés (sin datos), , , <br />
                                                Proyecto Final, 8, 4, anual, Diseño-Base de Datos
                                            </code>
                                        </div>
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-200 mb-2">
                                        Pega tu lista de materias aquí:
                                    </label>
                                    <textarea
                                        value={textInput}
                                        onChange={(e) => setTextInput(e.target.value)}
                                        className="w-full h-64 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition font-mono text-sm"
                                        placeholder="Programación I, 4, 1, 1&#10;Base de Datos, 6, 2, 1, Programación I&#10;Algoritmos, 4, 1, 2"
                                        disabled={loading}
                                    />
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
                                        onClick={handlePreview}
                                        disabled={loading || !textInput.trim()}
                                        className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30"
                                    >
                                        <FileText className="w-5 h-5" />
                                        Vista Previa
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-4 mb-4">
                                    <p className="text-green-200 text-sm">
                                        Se detectaron <strong>{previewSubjects.length} materias</strong>. Revisa la vista previa y confirma la importación.
                                    </p>
                                </div>

                                <div className="bg-white/5 rounded-lg p-4 mb-4 max-h-96 overflow-y-auto">
                                    <h3 className="text-white font-semibold mb-3">Vista Previa:</h3>
                                    <div className="space-y-2">
                                        {previewSubjects.map((subject, index) => (
                                            <div key={index} className="bg-white/5 rounded p-3 border border-white/10">
                                                <p className="text-white font-medium">{subject.name}</p>
                                                <div className="flex gap-3 mt-1 text-sm text-gray-300">
                                                    {subject.credits && <span>📚 {subject.credits} créditos</span>}
                                                    {subject.year && <span>📅 Año {subject.year}</span>}
                                                    {subject.semester !== undefined && (
                                                        <span>
                                                            📆 {subject.semester === 0 ? 'Anual' : `Cuatrimestre ${subject.semester}`}
                                                        </span>
                                                    )}
                                                    {subject.prerequisiteNames && subject.prerequisiteNames.length > 0 && (
                                                        <span>
                                                            🔗 Correlativas: {subject.prerequisiteNames.join(', ')}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {error && (
                                    <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-4 flex items-start gap-3">
                                        <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                        <p className="text-red-200 text-sm">{error}</p>
                                    </div>
                                )}

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setPreviewSubjects([])}
                                        className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-lg transition border border-white/10"
                                        disabled={loading}
                                    >
                                        Volver a Editar
                                    </button>
                                    <button
                                        onClick={handleImport}
                                        disabled={loading}
                                        className="flex-1 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-500/30"
                                    >
                                        {loading ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Importando...
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle className="w-5 h-5" />
                                                Confirmar Importación
                                            </>
                                        )}
                                    </button>
                                </div>
                            </>
                        )}
                    </>
                ) : (
                    <div className="text-center py-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/20 rounded-full mb-4">
                            <CheckCircle className="w-10 h-10 text-green-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">¡Importación exitosa!</h3>
                        <p className="text-gray-300">
                            Se importaron {previewSubjects.length} materias correctamente
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
