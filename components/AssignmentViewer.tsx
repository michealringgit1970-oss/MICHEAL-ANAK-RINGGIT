import React, { useState } from 'react';
import { Assignment, Rubric, AssignmentStatus, FileType } from '../types';
import { gradeAssignmentWithGemini } from '../services/geminiService';

interface AssignmentViewerProps {
    assignment: Assignment;
    rubric: Rubric;
    onUpdateAssignment: (updated: Assignment) => void;
    onBack: () => void;
}

export const AssignmentViewer: React.FC<AssignmentViewerProps> = ({
    assignment,
    rubric,
    onUpdateAssignment,
    onBack
}) => {
    const [isGrading, setIsGrading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAutoGrade = async () => {
        setIsGrading(true);
        setError(null);
        try {
            onUpdateAssignment({ ...assignment, status: AssignmentStatus.GRADING });
            
            const result = await gradeAssignmentWithGemini(
                assignment.fileContent,
                assignment.fileType,
                rubric,
                assignment.title
            );

            onUpdateAssignment({
                ...assignment,
                status: AssignmentStatus.GRADED,
                gradeResult: result
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred during grading');
            onUpdateAssignment({ ...assignment, status: AssignmentStatus.PENDING });
        } finally {
            setIsGrading(false);
        }
    };

    const renderFilePreview = () => {
        const { fileType, fileContent } = assignment;
        
        if (fileType === FileType.PDF) {
            return (
                <iframe
                    src={fileContent}
                    className="w-full h-full rounded-lg border border-slate-200"
                    title="PDF Preview"
                />
            );
        } else if (fileType === FileType.IMAGE_JPEG || fileType === FileType.IMAGE_PNG) {
            return (
                <div className="w-full h-full overflow-auto flex items-center justify-center bg-slate-100 rounded-lg">
                    <img src={fileContent} alt="Submission" className="max-w-full max-h-full object-contain" />
                </div>
            );
        } else if (fileType === FileType.TEXT) {
             // For text/plain, we need to decode base64
             try {
                const text = atob(fileContent.split(',')[1]);
                return (
                    <div className="w-full h-full p-6 bg-white overflow-auto rounded-lg border border-slate-200 font-mono text-sm whitespace-pre-wrap">
                        {text}
                    </div>
                );
             } catch (e) {
                 return <div className="text-red-500">Error decoding text file</div>;
             }
        }
        return <div className="p-4 text-slate-500">Preview not available for this file type.</div>;
    };

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col">
            {/* Header */}
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <button 
                        onClick={onBack}
                        className="p-2 rounded-full hover:bg-slate-200 text-slate-600 transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">{assignment.title}</h2>
                        <p className="text-sm text-slate-500">Submitted by Student ID: {assignment.studentId}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {assignment.status === AssignmentStatus.GRADED && (
                        <div className="px-3 py-1 bg-green-100 text-green-700 text-sm font-semibold rounded-full">
                            Grade: {assignment.gradeResult?.letterGrade} ({assignment.gradeResult?.score}%)
                        </div>
                    )}
                    <button
                        onClick={handleAutoGrade}
                        disabled={isGrading}
                        className={`px-4 py-2 rounded-lg font-medium shadow-sm flex items-center gap-2 text-white transition-all
                            ${isGrading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95'}
                        `}
                    >
                        {isGrading ? (
                            <>
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Grading...
                            </>
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                AI Auto-Grade
                            </>
                        )}
                    </button>
                </div>
            </div>

            {error && (
                <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg border border-red-100 text-sm">
                    {error}
                </div>
            )}

            {/* Content Area */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
                {/* Left: Document Viewer */}
                <div className="bg-slate-800 rounded-xl shadow-inner overflow-hidden flex flex-col">
                    <div className="bg-slate-900 px-4 py-2 text-xs text-slate-400 font-mono border-b border-slate-700 flex justify-between">
                        <span>{assignment.fileName}</span>
                        <span>PREVIEW</span>
                    </div>
                    <div className="flex-1 bg-slate-200 relative">
                        {renderFilePreview()}
                    </div>
                </div>

                {/* Right: Grading Panel */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
                    <div className="bg-slate-50 px-6 py-3 border-b border-slate-200">
                        <h3 className="font-semibold text-slate-700">Assessment Report</h3>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        {!assignment.gradeResult ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p>No grade generated yet.</p>
                                <p className="text-sm mt-2">Click "AI Auto-Grade" to analyze this assignment.</p>
                            </div>
                        ) : (
                            <>
                                {/* Score Card */}
                                <div className="flex items-center gap-4 bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                                    <div className="h-16 w-16 rounded-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-md">
                                        {assignment.gradeResult.score}
                                    </div>
                                    <div>
                                        <p className="text-sm text-indigo-800 font-medium">Total Score</p>
                                        <p className="text-2xl font-bold text-slate-800">{assignment.gradeResult.letterGrade}</p>
                                    </div>
                                    <div className="ml-auto text-right">
                                         <span className="text-xs text-indigo-400 uppercase font-bold tracking-wider">Status</span>
                                         <p className="text-sm font-medium text-green-600">Complete</p>
                                    </div>
                                </div>

                                {/* Summary */}
                                <div>
                                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-2">Summary</h4>
                                    <p className="text-slate-600 text-sm leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                                        {assignment.gradeResult.summary}
                                    </p>
                                </div>

                                {/* Strengths & Weaknesses Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                                        <h4 className="text-sm font-bold text-green-800 flex items-center gap-2 mb-3">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                            </svg>
                                            Strengths
                                        </h4>
                                        <ul className="space-y-2">
                                            {assignment.gradeResult.strengths.map((item, i) => (
                                                <li key={i} className="text-sm text-green-700 flex items-start gap-2">
                                                    <span className="mt-1.5 w-1 h-1 rounded-full bg-green-500 shrink-0"></span>
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
                                        <h4 className="text-sm font-bold text-amber-800 flex items-center gap-2 mb-3">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                            </svg>
                                            Areas for Improvement
                                        </h4>
                                        <ul className="space-y-2">
                                            {assignment.gradeResult.weaknesses.map((item, i) => (
                                                <li key={i} className="text-sm text-amber-800 flex items-start gap-2">
                                                    <span className="mt-1.5 w-1 h-1 rounded-full bg-amber-500 shrink-0"></span>
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                {/* Detailed Feedback */}
                                <div>
                                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-2">Detailed Analysis</h4>
                                    <div className="text-slate-600 text-sm leading-relaxed space-y-2">
                                        {assignment.gradeResult.detailedFeedback.split('\n').map((line, i) => (
                                            <p key={i}>{line}</p>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};