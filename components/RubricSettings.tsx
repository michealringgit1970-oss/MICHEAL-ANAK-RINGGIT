import React, { useState } from 'react';
import { Rubric, RubricCriteria } from '../types';

interface RubricSettingsProps {
    rubric: Rubric;
    onUpdate: (rubric: Rubric) => void;
}

export const RubricSettings: React.FC<RubricSettingsProps> = ({ rubric, onUpdate }) => {
    const [isOpen, setIsOpen] = useState(false);

    const handleCriteriaChange = (id: string, field: keyof RubricCriteria, value: string | number) => {
        const updatedCriteria = rubric.criteria.map(c =>
            c.id === id ? { ...c, [field]: value } : c
        );
        onUpdate({ ...rubric, criteria: updatedCriteria });
    };

    const addCriteria = () => {
        const newCriteria: RubricCriteria = {
            id: Date.now().toString(),
            name: 'New Criteria',
            description: 'Description of criteria',
            maxPoints: 10
        };
        onUpdate({ ...rubric, criteria: [...rubric.criteria, newCriteria] });
    };

    const removeCriteria = (id: string) => {
        onUpdate({ ...rubric, criteria: rubric.criteria.filter(c => c.id !== id) });
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div 
                className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center cursor-pointer"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <h2 className="font-semibold text-slate-700">Grading Rubric Configuration</h2>
                </div>
                <button className="text-slate-400 hover:text-slate-600">
                    {isOpen ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                        </svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    )}
                </button>
            </div>

            {isOpen && (
                <div className="p-6">
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Rubric Title</label>
                        <input
                            type="text"
                            value={rubric.title}
                            onChange={(e) => onUpdate({ ...rubric, title: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                        />
                    </div>

                    <div className="space-y-4">
                        {rubric.criteria.map((item) => (
                            <div key={item.id} className="p-4 border border-slate-100 bg-slate-50 rounded-lg relative group">
                                <button
                                    onClick={() => removeCriteria(item.id)}
                                    className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </button>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div className="md:col-span-1">
                                        <label className="block text-xs font-medium text-slate-500 mb-1">Criteria Name</label>
                                        <input
                                            type="text"
                                            value={item.name}
                                            onChange={(e) => handleCriteriaChange(item.id, 'name', e.target.value)}
                                            className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-medium text-slate-500 mb-1">Description</label>
                                        <input
                                            type="text"
                                            value={item.description}
                                            onChange={(e) => handleCriteriaChange(item.id, 'description', e.target.value)}
                                            className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                                        />
                                    </div>
                                    <div className="md:col-span-1">
                                        <label className="block text-xs font-medium text-slate-500 mb-1">Points</label>
                                        <input
                                            type="number"
                                            value={item.maxPoints}
                                            onChange={(e) => handleCriteriaChange(item.id, 'maxPoints', parseInt(e.target.value))}
                                            className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={addCriteria}
                        className="mt-4 flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                        </svg>
                        Add Criteria
                    </button>
                </div>
            )}
        </div>
    );
};