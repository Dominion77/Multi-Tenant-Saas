# Multi-tenant SaaS Ticket API

A robust, secure, and AI-powered ticket management system built with Node.js (Express), TypeScript, Supabase, and Gemini AI.

## Features

- **Multi-tenant Architecture**: Uses Supabase Row Level Security (RLS) to ensure data isolation between organizations.
- **AI Ticket Processing**: Automatically summarizes support tickets, assigns categories (Billing, Technical, Feature Request), and detects sentiment using **Gemini 1.5 Flash**.
- **Automated Workflows**: Triggers background tasks to analyze tickets and notifies teams via **Slack Webhooks**.
- **User Profiles**: Automatic profile creation on signup using Supabase DB Triggers.

## Tech Stack

- **Backend**: Node.js, Express, TypeScript
- **Database & Auth**: Supabase (PostgreSQL, Auth, RLS)
- **AI Layer**: Google Gemini API (`@google/generative-ai`)
- **Notifications**: Axios (Slack Webhooks)

## Prerequisites

- Node.js (v18+)
- A [Supabase](https://supabase.com/) project
- A [Google AI Studio](https://aistudio.google.com/) API key (for Gemini)

## Setup

1. **Clone the project**
2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Environment Variables**:
   Create a `.env` file in the root directory:

   ```env
   PORT=3000
   SUPABASE_URL=your_supabase_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Database Setup**:
   Run the SQL commands in `supabase/schema.sql` in your Supabase SQL Editor. This will:
   - Create `organizations`, `profiles`, and `tickets` tables.
   - Set up the `handle_new_user` trigger.
   - Enable RLS and set up the `get_auth_org_id()` helper function.

## Running the Application

- **Development Mode**:

  ```bash
  npm run dev
  ```

- **Build**:

  ```bash
  npm run build
  ```

## API Endpoints

### POST `/api/tickets`

Submit a new support ticket.

**Headers**:

- `Authorization: Bearer <SUPABASE_JWT>`

**Body**:

```json
{
  "title": "Cannot access billing dashboard",
  "description": "I keep getting a 403 error when I try to open the billing page.",
  "organization_id": "your-org-uuid"
}
```

## Security (RLS)

This project uses the "Supabase Way" for security. Each user's JWT is expected to have an `organization_id` in its `app_metadata`. The database RLS policies use the `public.get_auth_org_id()` function to ensure users can only see and interact with data belonging to their own organization.

## License

ISC
