import { Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { AuthenticatedRequest } from '../middleware/auth';
import { analyzeTicket } from '../services/gemini.service';
import { sendSlackNotification } from '../services/slack.service';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);

export const createTicket = async (req: AuthenticatedRequest, res: Response) => {
    const { title, description, organization_id } = req.body;

    if (!title || !description || !organization_id) {
        return res.status(400).json({ error: 'Missing required fields: title, description, organization_id' });
    }

    try {
        const { data: ticket, error } = await supabaseAdmin
            .from('tickets')
            .insert({
                title,
                description,
                organization_id,
                user_id: req.user.id,
                status: 'open'
            })
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({ message: 'Ticket submitted successfully', ticketId: ticket.id });

        processTicketBackground(ticket.id, title, description, organization_id);

    } catch (error: any) {
        console.error('Error creating ticket:', error);
        res.status(500).json({ error: error.message });
    }
};

const processTicketBackground = async (ticketId: string, title: string, description: string, organizationId: string) => {
    try {
        const analysis = await analyzeTicket(title, description);

        await supabaseAdmin
            .from('tickets')
            .update({
                summary: analysis.summary,
                category: analysis.category,
                sentiment: analysis.sentiment
            })
            .eq('id', ticketId);

        const { data: org } = await supabaseAdmin
            .from('organizations')
            .select('slack_webhook_url, name')
            .eq('id', organizationId)
            .single();

        if (org?.slack_webhook_url) {
            const message = `🚀 *New Ticket Analyzed*\n*Org:* ${org.name}\n*Summary:* ${analysis.summary}\n*Category:* ${analysis.category}\n*Sentiment:* ${analysis.sentiment}\n*Link:* https://your-admin-app.com/tickets/${ticketId}`;
            await sendSlackNotification(org.slack_webhook_url, message);
        }

    } catch (error) {
        console.error(`Error in background processing for ticket ${ticketId}:`, error);
    }
};
