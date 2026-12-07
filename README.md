# ContractShield

AI-powered legal-tech platform for freelance contract risk analysis, one-click clause revision, and smart contract generation with separate **HRD** and **Freelancer** workspaces.

Built for **STACK 2026 - GDGOC ITB** by **IT26 Kecil Cabe Rawit** (Telkom University Surabaya).

## Key Features

- **AI Contract Risk Analyzer & Live Chat** — Powered by Google Gemini API (`gemini-flash-latest`) with structured JSON output and automatic fallback, highlighting risky clauses and suggesting safer rewrites in one click.
- **Smart Contract Generator** — Generates tailored freelance agreements based on company playbook standards (payment terms, IP ownership, revision limits) and sends drafts directly to the Freelancer's Contract Vault.
- **Role-Based Access Control (RBAC)** — Strict route protection and tailored navigation separating **Admin HRD** (`/workspace`, `/dashboard`, `/ai-analyzer`, `/admin`) and **Freelancer** (`/freelancer`, `/ai-analyzer`) workflows.
- **HRD Workspace** — Applicant screening with AI match scores, status management, analytics dashboard, and customizable Company Playbook.
- **Freelancer Portal** — Job board, real-time application tracker, Contract Vault (PDF upload & digital sign-off), and instant contract risk check.
- **Command Palette (`Cmd/Ctrl + K`)** — Role-aware quick navigation across pages, documents, applicants, and actions.

## Tech Stack

- **Framework:** Next.js (App Router), React, TypeScript
- **Styling & Motion:** Tailwind CSS, Framer Motion, Lucide Icons
- **AI Integration:** Google Gemini API (`gemini-flash-latest`)
- **State Management:** Custom React Context store with `localStorage` persistence

## Getting Started

1. Clone the repository:
   ```bash
   git clone [https://github.com/r4nggzxz-ops/contractshield.git](https://github.com/r4nggzxz-ops/contractshield.git)
   cd contractshield