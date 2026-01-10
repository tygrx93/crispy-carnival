# PII Guard

Privacy-preserving middleware for AI chat with visual pipeline demonstration.

## Overview

PII Guard automatically detects and masks Personally Identifiable Information (PII) before sending prompts to AI models, then restores the original values in responses. The entire pipeline is visualized in a 6-panel interface, making it perfect for demos and educational purposes.

## Features

### PII Detection & Masking
- **Names** - Using NLP (Compromise.js)
- **Email addresses** - Regex patterns
- **Phone numbers** - Multiple formats supported
- **Physical addresses** - Street addresses, city/state/zip
- **Company names** - NLP + suffix detection
- **Dates** - Various formats including DOB
- **Financial figures** - Currency amounts
- **Account numbers** - SSN, credit cards, generic accounts

### Visual Pipeline
```
┌─────────────────┬─────────────────┬─────────────────┐
│   USER INPUT    │   PII MAPPING   │  MASKED OUTPUT  │
│   (Real PII)    │   (Live table)  │  (What AI sees) │
└─────────────────┴─────────────────┴─────────────────┘
                          ↓
                    [SEND TO AI]
                          ↓
┌─────────────────┬─────────────────┬─────────────────┐
│  MASKED         │   PII MAPPING   │  FINAL OUTPUT   │
│  RESPONSE       │   (Same table)  │  (PII restored) │
└─────────────────┴─────────────────┴─────────────────┘
```

### Multi-Model Support
- **Claude** (Anthropic) - claude-sonnet-4-20250514, claude-opus-4-20250514
- **Gemini** (Google) - gemini-1.5-flash, gemini-1.5-pro

### Demo Features
- **Sample Prompts** - Pre-filled examples with realistic PII
- **Step Mode** - Manually advance through each pipeline stage
- **AI Vision Toggle** - See exactly what the AI sees vs. what you see
- **Color-coded PII** - Different colors for different PII types

## Setup

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### API Keys

Click the "🔑 API Keys" button to enter your API keys:
- **Claude**: Get from [console.anthropic.com](https://console.anthropic.com)
- **Gemini**: Get from [makersuite.google.com](https://makersuite.google.com/app/apikey)

Keys are stored in your browser's localStorage - never sent anywhere except to their respective APIs.

## Usage

1. **Enter your API key** for Claude or Gemini
2. **Type a message** containing PII (names, emails, etc.) in the input panel
3. Watch the **mapping table** populate with detected entities
4. See the **masked version** that will be sent to the AI
5. Click **Send with Privacy Guard**
6. Watch the response flow through the de-masking pipeline
7. See your **final response** with original names restored

### Step-by-Step Mode

Enable "Step Mode" to manually advance through each stage:
1. Detection
2. Masking
3. Sending
4. Receiving
5. De-masking
6. Complete

## Architecture

```
src/
├── components/
│   ├── controls/      # UI controls (buttons, modals, selectors)
│   ├── layout/        # Page layout components
│   └── pipeline/      # 6-panel pipeline visualization
├── data/
│   └── samplePrompts.ts  # Demo prompts with PII
├── lib/
│   ├── llm/           # LLM provider integrations
│   ├── pii/           # Detection, masking, de-masking
│   ├── store/         # Zustand state management
│   └── types.ts       # TypeScript types
└── App.tsx            # Root component
```

## PII Type Color Coding

| Type | Color | Example |
|------|-------|---------|
| Person | Blue | John Smith |
| Email | Green | john@email.com |
| Phone | Purple | (555) 123-4567 |
| Address | Orange | 123 Main St |
| Company | Pink | Acme Corp |
| Date | Cyan | 03/15/1990 |
| Financial | Yellow | $1,250.00 |
| Account | Red | ***-**-1234 |

## Known Limitations

- NER accuracy depends on Compromise.js - may miss some names or incorrectly identify common words
- Address detection limited to US formats
- No multi-language support yet
- Client-side only - no server persistence

## Edge Cases Handled

- Same person mentioned multiple times → same placeholder
- Possessive forms (`[PERSON_1]'s`) → properly de-masked
- Multi-turn conversations → mappings persist
- Placeholder case variations → handled in de-masking

## Tech Stack

- **React 18** + TypeScript
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Framer Motion** - Animations
- **Zustand** - State management
- **Compromise.js** - NLP for name/org detection

## License

MIT
