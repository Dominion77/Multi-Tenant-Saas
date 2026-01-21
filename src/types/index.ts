export interface Organization {
    id: string;
    name: string;
    slack_webhook_url?: string;
    created_at: string;
}

export interface Ticket {
    id: string;
    organization_id: string;
    user_id: string;
    title: string;
    description: string;
    status: 'open' | 'closed' | 'in-progress';
    category?: 'Billing' | 'Technical' | 'Feature Request';
    sentiment?: 'Positive' | 'Neutral' | 'Negative';
    summary?: string;
    created_at: string;
}

export interface CreateTicketRequest {
    title: string;
    description: string;
    organization_id: string;
}

export interface TicketAnalysis {
    summary: string;
    category: 'Billing' | 'Technical' | 'Feature Request';
    sentiment: 'Positive' | 'Neutral' | 'Negative';
}
