import type { Subject, SubjectStatus } from '../types';

/**
 * Checks if a subject is available to be taken based on its prerequisites.
 * A subject is available if it has no prerequisites or if all its prerequisites are approved.
 */
export function isSubjectAvailable(subject: Subject, allSubjects: Subject[]): boolean {
    if (!subject.prerequisites || subject.prerequisites.length === 0) {
        return true;
    }

    return subject.prerequisites.every(prereqId => {
        const prereqSubject = allSubjects.find(s => s.id === prereqId);
        // If prerequisite subject is not found (deleted?), we assume it's not approved.
        // Or should we assume it's not blocking? Safer to assume it's blocking.
        return prereqSubject?.status === 'approved';
    });
}

/**
 * Determines the computed status of a subject for UI display.
 * - If status is 'approved' or 'in_progress', returns that status.
 * - If status is 'pending', checks prerequisites to return 'available' or 'blocked'.
 */
export function getSubjectStatus(subject: Subject, allSubjects: Subject[]): SubjectStatus {
    if (subject.status === 'approved' || subject.status === 'in_progress') {
        return subject.status;
    }

    // If status is pending, check if it's blocked by prerequisites
    return isSubjectAvailable(subject, allSubjects) ? 'available' : 'blocked';
}

/**
 * specific check to see if a subject can be added as a prerequisite to another subject.
 * Prevents:
 * 1. Circular dependencies (A depends on B, B cannot depend on A)
 * 2. Self-dependency (A cannot depend on A)
 */
export function canAddPrerequisite(targetSubjectId: string, potentialPrerequisiteId: string, allSubjects: Subject[]): boolean {
    if (targetSubjectId === potentialPrerequisiteId) return false;

    // Check for circular dependency
    // If we make A depend on B, we must ensure B does not already depend on A (directly or indirectly)
    
    const visited = new Set<string>();
    const stack = [potentialPrerequisiteId];

    while (stack.length > 0) {
        const currentId = stack.pop()!;
        if (visited.has(currentId)) continue;
        visited.add(currentId);

        if (currentId === targetSubjectId) return false; // Circular dependency detected

        const currentSubject = allSubjects.find(s => s.id === currentId);
        if (currentSubject && currentSubject.prerequisites) {
            stack.push(...currentSubject.prerequisites);
        }
    }

    return true;
}
