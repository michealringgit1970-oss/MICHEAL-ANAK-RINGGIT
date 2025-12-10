export enum AssignmentStatus {
    PENDING = 'PENDING',
    GRADING = 'GRADING',
    GRADED = 'GRADED',
}

export enum FileType {
    PDF = 'application/pdf',
    IMAGE_JPEG = 'image/jpeg',
    IMAGE_PNG = 'image/png',
    TEXT = 'text/plain',
    UNKNOWN = 'unknown'
}

export interface Student {
    id: string;
    name: string;
    email: string;
}

export interface Assignment {
    id: string;
    studentId: string;
    title: string;
    submittedDate: string;
    fileContent: string; // Base64 string
    fileName: string;
    fileType: FileType;
    status: AssignmentStatus;
    gradeResult?: GradeResult;
}

export interface GradeResult {
    score: number;
    letterGrade: string;
    summary: string;
    strengths: string[];
    weaknesses: string[];
    detailedFeedback: string;
}

export interface RubricCriteria {
    id: string;
    name: string;
    description: string;
    maxPoints: number;
}

export interface Rubric {
    id: string;
    title: string;
    description: string;
    criteria: RubricCriteria[];
}