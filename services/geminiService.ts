import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Rubric } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey });

// Define the response schema for strict JSON output
const gradeSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        score: {
            type: Type.NUMBER,
            description: "The total numerical score out of 100 based on the rubric.",
        },
        letterGrade: {
            type: Type.STRING,
            description: "The letter grade (A, B, C, D, F).",
        },
        summary: {
            type: Type.STRING,
            description: "A concise summary of the assessment.",
        },
        strengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of key strengths found in the work.",
        },
        weaknesses: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of areas for improvement.",
        },
        detailedFeedback: {
            type: Type.STRING,
            description: "Detailed feedback explaining the score based on each rubric criteria.",
        },
    },
    required: ["score", "letterGrade", "summary", "strengths", "weaknesses", "detailedFeedback"],
};

export const gradeAssignmentWithGemini = async (
    fileBase64: string,
    mimeType: string,
    rubric: Rubric,
    assignmentPrompt?: string
) => {
    try {
        const rubricText = rubric.criteria
            .map(c => `- ${c.name} (${c.maxPoints} pts): ${c.description}`)
            .join("\n");

        const promptText = `
      You are an expert academic grader. Please grade the attached student assignment.
      
      Assignment Context: ${assignmentPrompt || "General Assignment"}
      
      Use the following Rubric to determine the score:
      ${rubricText}
      
      Analyze the content critically. Be constructive but fair.
      Return the result in JSON format.
    `;

        // Strip the data:image/...;base64, prefix if present for the API
        const cleanBase64 = fileBase64.split(',')[1] || fileBase64;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    {
                        text: promptText
                    },
                    {
                        inlineData: {
                            mimeType: mimeType,
                            data: cleanBase64
                        }
                    }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: gradeSchema,
                temperature: 0.3, // Lower temperature for more consistent grading
            }
        });

        if (response.text) {
            return JSON.parse(response.text);
        } else {
            throw new Error("No response text generated");
        }

    } catch (error) {
        console.error("Error grading assignment:", error);
        throw error;
    }
};