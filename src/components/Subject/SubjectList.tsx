import { BookOpen } from 'lucide-react';
import { SubjectCard } from './SubjectCard';
import type { Subject } from '../../types';
import { getSubjectStatus } from '../../utils/subjectUtils';

interface SubjectListProps {
  subjects: Subject[];
  loading: boolean;
  onEdit: (subject: Subject) => void;
  onDelete: (subjectId: string) => void;
  onApprove: (subjectId: string) => void;
}

export function SubjectList({ subjects, loading, onEdit, onDelete, onApprove }: SubjectListProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white/10 backdrop-blur-lg rounded-xl shadow-lg p-5 border border-white/20 animate-pulse"
          >
            <div className="h-6 bg-white/20 rounded mb-3 w-3/4"></div>
            <div className="h-4 bg-white/20 rounded mb-2 w-1/2"></div>
            <div className="h-4 bg-white/20 rounded w-2/3"></div>
          </div>
        ))}
      </div>
    );
  }

  if (subjects.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-6">
          <BookOpen className="w-10 h-10 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-3">No hay materias aún</h3>
        <p className="text-gray-300 mb-6 max-w-md mx-auto">
          Comienza agregando tus materias para hacer seguimiento de tu progreso académico.
        </p>
      </div>
    );
  }

  // Group subjects by status
  const groupedByStatus = {
    in_progress: subjects.filter((s) => s.status === 'in_progress'),
    available: subjects.filter((s) => s.status === 'pending' && getSubjectStatus(s, subjects) === 'available'),
    blocked: subjects.filter((s) => s.status === 'pending' && getSubjectStatus(s, subjects) === 'blocked'),
    approved: subjects.filter((s) => s.status === 'approved'),
  };

  // Function to group subjects by year
  const groupByYear = (subjectList: Subject[]) => {
    const grouped: Record<number, Subject[]> = {};
    const noYear: Subject[] = [];

    subjectList.forEach((subject) => {
      if (subject.year) {
        if (!grouped[subject.year]) {
          grouped[subject.year] = [];
        }
        grouped[subject.year].push(subject);
      } else {
        noYear.push(subject);
      }
    });

    return { grouped, noYear };
  };

  // Render a section with year grouping
  const renderSection = (
    title: string,
    subjectList: Subject[],
    color: string,
    showApprove: boolean = false
  ) => {
    if (subjectList.length === 0) return null;

    const { grouped, noYear } = groupByYear(subjectList);
    const years = Object.keys(grouped).map(Number).sort((a, b) => a - b);

    return (
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className={`w-2 h-2 ${color} rounded-full`}></span>
          {title} ({subjectList.length})
        </h3>

        {years.map((year) => (
          <div key={year} className="mb-6">
            <h4 className="text-lg font-medium text-gray-300 mb-3 ml-4">
              {year}° Año
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {grouped[year].map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  allSubjects={subjects}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onApprove={showApprove ? onApprove : undefined}
                />
              ))}
            </div>
          </div>
        ))}

        {noYear.length > 0 && (
          <div className="mb-6">
            <h4 className="text-lg font-medium text-gray-300 mb-3 ml-4">Sin año asignado</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {noYear.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  allSubjects={subjects}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onApprove={showApprove ? onApprove : undefined}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {renderSection('Cursando', groupedByStatus.in_progress, 'bg-blue-400')}
      {renderSection('Disponibles para cursar', groupedByStatus.available, 'bg-emerald-400', true)}
      {renderSection('Bloqueadas por correlativas', groupedByStatus.blocked, 'bg-red-400')}
      {renderSection('Aprobadas', groupedByStatus.approved, 'bg-green-400')}
    </div>
  );
}
