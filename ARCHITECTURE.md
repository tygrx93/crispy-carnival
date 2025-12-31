# Acupressure 3D Explorer - System Architecture

## Overview

A production-grade educational web application for exploring acupressure logic through 3D visualization. This system embraces uncertainty and plurality, surfacing multiple interpretations rather than collapsing into singular recommendations.

## Core Principles

1. **Epistemic Humility**: Every interaction reinforces that this is exploratory, not prescriptive
2. **Plurality Over Singularity**: Multiple traditions/schools shown side-by-side
3. **Uncertainty as Feature**: Confidence levels, disagreements, and weak consensus are first-class citizens
4. **Visual Truth**: The 3D interface communicates complexity that text cannot

## Technology Stack

### Frontend
- **React 18+** with TypeScript for type-safe component architecture
- **Three.js** (via @react-three/fiber) for 3D rendering
  - *Chosen over Babylon.js because*:
    - Smaller bundle size for web-first application
    - Better React integration via @react-three/fiber ecosystem
    - More extensive community resources for medical/anatomical models
    - Declarative paradigm aligns with React mental model
- **Zustand** for state management (lightweight, supports complex nested state)
- **Framer Motion** for 2D UI animations
- **TailwindCSS** for styling with custom design tokens

### Data Layer
- **Static JSON** for initial development (symptom maps, point data)
- **Architecture ready for**: PostgreSQL + Prisma backend when scaling

### Build Tools
- **Vite** for fast development and optimized production builds
- **TypeScript** strict mode throughout

## System Components

```
┌─────────────────────────────────────────────────────────────────┐
│                        Application Shell                         │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │  Educational    │  │   Subscription  │  │    Session      │  │
│  │  Disclaimer     │  │   Gate          │  │    State        │  │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                         Main Interface                           │
│  ┌──────────────────────────┐  ┌──────────────────────────────┐ │
│  │                          │  │     Interpretation Panel     │ │
│  │     3D Body Viewport     │  │  ┌────────────────────────┐  │ │
│  │                          │  │  │ School A: Points [...] │  │ │
│  │   ┌──────────────────┐   │  │  │ Confidence: ████░░     │  │ │
│  │   │  Acupoint Nodes  │   │  │  ├────────────────────────┤  │ │
│  │   │  (layered render)│   │  │  │ School B: Points [...] │  │ │
│  │   └──────────────────┘   │  │  │ Confidence: ██░░░░     │  │ │
│  │                          │  │  └────────────────────────┘  │ │
│  └──────────────────────────┘  │                              │ │
│                                │  ┌────────────────────────┐  │ │
│  ┌──────────────────────────┐  │  │ Uncertainty Explainer  │  │ │
│  │   Symptom Input Panel    │  │  │ "Why interpretations   │  │ │
│  │   [Free text + clusters] │  │  │  differ..."            │  │ │
│  └──────────────────────────┘  │  └────────────────────────┘  │ │
│                                └──────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

```
User Input (Symptoms)
        │
        ▼
┌───────────────────┐
│ Symptom Normalizer│ ──► Free text → structured symptom IDs
└───────────────────┘
        │
        ▼
┌───────────────────┐
│ Interpretation    │ ──► Maps symptoms to multiple point sets
│ Engine            │     Each set tagged with:
└───────────────────┘       - School/tradition source
        │                   - Confidence level (0-1)
        ▼                   - Rationale text
┌───────────────────┐       - Disagreement notes
│ Visualization     │
│ Compositor        │ ──► Layers interpretations visually
└───────────────────┘       - Opacity = confidence
        │                   - Color = school
        ▼                   - Glow = consensus strength
┌───────────────────┐
│ 3D Renderer       │ ──► Three.js scene with body + points
└───────────────────┘
```

## State Management Structure

```typescript
interface AppState {
  // User session
  session: {
    tier: 'free' | 'paid';
    hasAcknowledgedDisclaimer: boolean;
  };

  // Symptom exploration
  symptoms: {
    freeTextInput: string;
    selectedClusters: SymptomCluster[];
    normalizedSymptoms: NormalizedSymptom[];
  };

  // Interpretations (the core complexity)
  interpretations: {
    active: Interpretation[];
    visibleSchools: SchoolId[];
    hoveredPoint: PointId | null;
    selectedPoint: PointId | null;
  };

  // 3D viewport
  viewport: {
    cameraPosition: Vector3;
    bodyModel: 'male' | 'female';
    visibleLayers: ('skin' | 'meridians' | 'points')[];
  };
}
```

## Security & Compliance Considerations

1. **No Health Data Storage**: Session-only, no persistence of symptom inputs
2. **Prominent Disclaimers**: Legal text reviewed by healthcare compliance
3. **No Algorithmic Recommendations**: System surfaces interpretations, never "prescribes"
4. **Audit Trail Ready**: Architecture supports logging for compliance audits

## Paid Tier Architecture

### Free Tier
- View 3D body model
- Input up to 2 symptom clusters
- See primary interpretation only
- Educational content limited

### Paid Tier ($X/month)
- Unlimited symptom exploration
- All interpretation schools visible
- Comparative analysis tools
- Detailed point explanations
- Uncertainty deep-dives
- Export/save explorations

### Implementation
- Subscription state managed client-side (JWT claims)
- Stripe Customer Portal integration ready
- Feature flags control access to paid components

## What Requires Licensed Human Judgment

**DO NOT AUTOMATE**:
1. ❌ Mapping symptoms to specific conditions/diagnoses
2. ❌ Recommending treatment protocols
3. ❌ Prioritizing one interpretation over another
4. ❌ Suggesting frequency/duration of any practice
5. ❌ Interpreting user feedback about outcomes

**SAFE TO AUTOMATE**:
1. ✅ Surfacing existing interpretations from documented traditions
2. ✅ Visualizing anatomical point locations
3. ✅ Showing historical/theoretical rationales
4. ✅ Displaying uncertainty and disagreement
5. ✅ Educational explanations of acupressure theory

## File Structure

```
src/
├── components/
│   ├── 3d/
│   │   ├── BodyModel.tsx
│   │   ├── AcupointNode.tsx
│   │   ├── MeridianLine.tsx
│   │   └── ViewportControls.tsx
│   ├── panels/
│   │   ├── SymptomInput.tsx
│   │   ├── InterpretationPanel.tsx
│   │   └── PointDetailPanel.tsx
│   ├── educational/
│   │   ├── DisclaimerModal.tsx
│   │   ├── UncertaintyExplainer.tsx
│   │   └── TheoryExplainer.tsx
│   └── layout/
│       ├── AppShell.tsx
│       └── PaywallGate.tsx
├── data/
│   ├── points.json
│   ├── symptoms.json
│   ├── interpretations.json
│   └── schools.json
├── stores/
│   ├── useAppStore.ts
│   └── useViewportStore.ts
├── types/
│   └── index.ts
├── utils/
│   ├── symptomNormalizer.ts
│   └── interpretationEngine.ts
└── App.tsx
```

## Performance Targets

- Initial load: < 3 seconds on 4G
- 3D interaction: 60fps on mid-range devices
- Memory footprint: < 200MB including 3D model
- Bundle size: < 500KB gzipped (excluding 3D assets)
