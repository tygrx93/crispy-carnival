# Acupressure 3D Explorer

A production-grade educational web application for exploring acupressure logic through 3D visualization.

## Core Philosophy

This application is built on the principle that **acupressure knowledge is pluralistic**. Rather than presenting a single "correct" interpretation, it surfaces multiple viewpoints from different traditions, visualizes uncertainty, and teaches users how acupressure reasoning works.

### What This Is
- An educational exploration tool
- A visualization of multiple acupressure traditions
- An honest representation of uncertainty and disagreement

### What This Is NOT
- Medical advice
- A diagnostic tool
- A treatment recommendation system

## Features

### 3D Visualization
- Interactive human body model
- Acupressure points rendered with visual encoding:
  - **Brightness/Opacity**: Confidence level
  - **Size**: Consensus strength across traditions
  - **Color rings**: School/tradition associations
  - **Green halo**: Cross-tradition consensus

### Multi-Interpretation Engine
- Classical TCM
- Modern TCM
- Japanese Meridian Therapy
- Five Element Acupuncture
- Korean Hand Therapy
- Auricular Acupressure

### Symptom Explorer
- Free-text input with keyword matching
- Structured symptom clusters
- Category-based browsing

### Uncertainty Visualization
- Confidence bars with clear explanations
- Disagreement documentation
- Source citations

### Paid Tier Features
- Unlimited symptom exploration
- All traditions visible
- Detailed rationales
- Cross-tradition comparison
- Disagreement analysis

## Tech Stack

- **React 18** + TypeScript
- **Three.js** via @react-three/fiber
- **Zustand** for state management
- **Framer Motion** for animations
- **TailwindCSS** for styling
- **Vite** for bundling

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed system design.

## Data Model

### Key Types

```typescript
// Point → Multiple rationales
interface AcupressurePoint {
  id: PointId;
  names: { primary, code, chinese, alternates };
  location: { position, region, anatomicalDescription };
  meridians: MeridianAssociation[];
  traditionalAttributes: { element, pointType, schoolSpecificAttributes };
  cautions: { general, pregnancy, contraindications };
}

// Symptom → Multiple point sets
interface Interpretation {
  id: InterpretationId;
  schoolId: SchoolId;
  forSymptoms: SymptomId[];
  pointMappings: PointMapping[];
  confidence: ConfidenceLevel;
  rationale: { summary, detailed, framework };
  disagreements: Disagreement[];
  sources: Source[];
}

// Point confidence variability
interface ConfidenceLevel {
  value: number; // 0-1
  explanation: string;
  sources: string[];
}
```

## What Requires Human Judgment

**DO NOT AUTOMATE:**
- Mapping symptoms to specific diagnoses
- Recommending treatment protocols
- Prioritizing interpretations
- Suggesting frequency/duration
- Interpreting outcome feedback

**SAFE TO AUTOMATE:**
- Surfacing documented interpretations
- Visualizing point locations
- Showing historical rationales
- Displaying uncertainty
- Educational explanations

## License

Proprietary - All rights reserved

---

*You are not building a wellness toy. You are building a truthful interface to a non-linear medical knowledge system.*
