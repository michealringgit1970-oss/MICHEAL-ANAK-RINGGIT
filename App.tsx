import React, { useState, useRef } from 'react';
import { RubricSettings } from './components/RubricSettings';
import { AssignmentViewer } from './components/AssignmentViewer';
import { Assignment, AssignmentStatus, FileType, Rubric, Student } from './types';

// Mock Data
const STUDENTS: Student[] = [
    { id: 'S001', name: 'Ali Bin Ahmad', email: 'ali@school.edu.my' },
    { id: 'S002', name: 'Siti Sarah', email: 'siti@school.edu.my' },
];

const DEFAULT_RUBRIC: Rubric = {
    id: 'default',
    title: 'Standard Essay Rubric',
    description: 'General evaluation for written assignments',
    criteria: [
        { id: 'c1', name: 'Content & Relevance', description: 'Understanding of topic and depth of analysis', maxPoints: 40 },
        { id: 'c2', name: 'Organization', description: 'Logical flow and structure', maxPoints: 30 },
        { id: 'c3', name: 'Grammar & Style', description: 'Language usage and tone', maxPoints: 30 },
    ]
};

function App() {
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(null);
    const [rubric, setRubric] = useState<Rubric>(DEFAULT_RUBRIC);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result as string;
            
            // Determine file type
            let fileType = FileType.UNKNOWN;
            if (file.type === 'application/pdf') fileType = FileType.PDF;
            else if (file.type === 'image/jpeg') fileType = FileType.IMAGE_JPEG;
            else if (file.type === 'image/png') fileType = FileType.IMAGE_PNG;
            else if (file.type === 'text/plain') fileType = FileType.TEXT;

            const newAssignment: Assignment = {
                id: Date.now().toString(),
                studentId: STUDENTS[Math.floor(Math.random() * STUDENTS.length)].id, // Random mock student
                title: file.name.split('.')[0],
                fileName: file.name,
                submittedDate: new Date().toISOString(),
                fileContent: result,
                fileType: fileType,
                status: AssignmentStatus.PENDING
            };

            setAssignments(prev => [newAssignment, ...prev]);
        };
        reader.readAsDataURL(file);
        
        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleUpdateAssignment = (updated: Assignment) => {
        setAssignments(prev => prev.map(a => a.id === updated.id ? updated : a));
    };

    const selectedAssignment = assignments.find(a => a.id === selectedAssignmentId);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
            {/* Navbar */}
            <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center gap-3">
                            <div className="bg-indigo-600 p-2 rounded-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path d="M12 14l9-5-9-5-9 5 9 5z" />
                                    <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                                </svg>
                            </div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
                                EduGrade AI
                            </span>
                        </div>
                        <div className="flex items-center">
                            <div className="text-sm text-slate-500 mr-4">Teacher Mode</div>
                            <div className="h-8 w-8 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
                                <img src="https://picsum.photos/100/100" alt="Avatar" />
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {selectedAssignment ? (
                    <AssignmentViewer 
                        assignment={selectedAssignment}
                        rubric={rubric}
                        onUpdateAssignment={handleUpdateAssignment}
                        onBack={() => setSelectedAssignmentId(null)}
                    />
                ) : (
                    <div className="space-y-8">
                        {/* Dashboard Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                                <p className="text-sm font-medium text-slate-500">Total Assignments</p>
                                <p className="text-3xl font-bold text-slate-800 mt-2">{assignments.length}</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                                <p className="text-sm font-medium text-slate-500">Graded</p>
                                <p className="text-3xl font-bold text-green-600 mt-2">
                                    {assignments.filter(a => a.status === AssignmentStatus.GRADED).length}
                                </p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                                <p className="text-sm font-medium text-slate-500">Pending</p>
                                <p className="text-3xl font-bold text-amber-500 mt-2">
                                    {assignments.filter(a => a.status === AssignmentStatus.PENDING).length}
                                </p>
                            </div>
                        </div>

                        {/* Rubric Config */}
                        <RubricSettings rubric={rubric} onUpdate={setRubric} />

                        {/* File Upload / Drive Import Simulation */}
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <h2 className="text-lg font-bold text-slate-800">Student Submissions</h2>
                                
                                <div className="flex gap-3">
                                    <input 
                                        type="file" 
                                        ref={fileInputRef}
                                        onChange={handleFileUpload}
                                        className="hidden" 
                                        accept=".pdf,.jpg,.jpeg,.png,.txt"
                                    />
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                        </svg>
                                        Import Submission
                                    </button>
                                </div>
                            </div>
                            
                            {assignments.length === 0 ? (
                                <div className="p-12 text-center text-slate-400 bg-slate-50/50">
                                    <div className="mx-auto w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-medium text-slate-700">No assignments found</h3>
                                    <p className="text-slate-500 max-w-sm mx-auto mt-2">Upload a PDF, Image, or Text file to start grading students using AI.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm text-slate-600">
                                        <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                                            <tr>
                                                <th className="px-6 py-4">Title</th>
                                                <th className="px-6 py-4">Student</th>
                                                <th className="px-6 py-4">Status</th>
                                                <th className="px-6 py-4">Grade</th>
                                                <th className="px-6 py-4 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {assignments.map((assignment) => {
                                                const student = STUDENTS.find(s => s.id === assignment.studentId);
                                                return (
                                                    <tr key={assignment.id} className="hover:bg-slate-50 transition-colors">
                                                        <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-3">
                                                            {/* File Icon based on type */}
                                                            <div className="p-2 bg-indigo-50 rounded text-indigo-600">
                                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                                                                </svg>
                                                            </div>
                                                            {assignment.title}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-2">
                                                                <div className="h-6 w-6 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-500">
                                                                    {student?.name.charAt(0)}
                                                                </div>
                                                                {student?.name || 'Unknown'}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                                                ${assignment.status === AssignmentStatus.GRADED ? 'bg-green-100 text-green-800' : 
                                                                  assignment.status === AssignmentStatus.GRADING ? 'bg-blue-100 text-blue-800' : 
                                                                  'bg-amber-100 text-amber-800'}`}>
                                                                {assignment.status}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 font-bold text-slate-800">
                                                            {assignment.gradeResult ? `${assignment.gradeResult.score}% (${assignment.gradeResult.letterGrade})` : '-'}
                                                        </td>
                                                        <td className="px-6 py-4 text-right">
                                                            <button 
                                                                onClick={() => setSelectedAssignmentId(assignment.id)}
                                                                className="text-indigo-600 hover:text-indigo-900 font-medium text-sm"
                                                            >
                                                                {assignment.status === AssignmentStatus.GRADED ? 'View Report' : 'Grade Now'}
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;