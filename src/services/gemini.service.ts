import { GoogleGenerativeAI, SchemaType, Schema } from '@google/generative-ai';
import { TicketAnalysis } from '../types/index';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const responseSchema: Schema = {
    type: SchemaType.OBJECT,
    properties: {
        summary: { type: SchemaType.STRING, description: 'A concise 1-sentence summary of the issue.' } as any,
        category: { type: SchemaType.STRING, enum: ['Billing', 'Technical', 'Feature Request'] } as any,
        sentiment: { type: SchemaType.STRING, enum: ['Positive', 'Neutral', 'Negative'] } as any
    },
    required: ['summary', 'category', 'sentiment']
};

export const analyzeTicket = async (title: string, description: string): Promise<TicketAnalysis> => {
    const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: responseSchema
        }
    });

    const prompt = `Analyze this support ticket:
    Title: ${title}
    Description: ${description}`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return JSON.parse(response.text()) as TicketAnalysis;
    } catch (error) {
        console.error('Error analyzing ticket with Gemini:', error);

        return {
            summary: 'Automatic analysis failed.',
            category: 'Technical',
            sentiment: 'Neutral'
        };
    }
};
