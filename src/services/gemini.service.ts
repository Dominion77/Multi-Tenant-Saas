import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export interface TicketAnalysis {
    summary: string;
    category: 'Billing' | 'Technical' | 'Feature Request';
    sentiment: 'Positive' | 'Neutral' | 'Negative';
}

export const analyzeTicket = async (title: string, description: string): Promise<TicketAnalysis> => {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
    Analyze the following support ticket and provide a JSON response.
    
    Ticket Title: ${title}
    Ticket Description: ${description}
    
    The JSON should have these fields:
    - summary: A concise 1-sentence summary of the issue.
    - category: Must be one of "Billing", "Technical", or "Feature Request".
    - sentiment: Must be one of "Positive", "Neutral", or "Negative".
    
    Response format:
    {
      "summary": "...",
      "category": "...",
      "sentiment": "..."
    }
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('Failed to parse AI response as JSON');
        }

        return JSON.parse(jsonMatch[0]) as TicketAnalysis;
    } catch (error) {
        console.error('Error analyzing ticket with Gemini:', error);
        
        return {
            summary: 'Automatic analysis failed.',
            category: 'Technical',
            sentiment: 'Neutral'
        };
    }
};
