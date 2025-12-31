/**
 * Core Type Definitions for Acupressure 3D Explorer
 *
 * Design Philosophy:
 * - Every type encodes uncertainty where it exists
 * - Multiple interpretations are first-class citizens
 * - No type allows "single best answer" patterns
 */

// ============================================================================
// FOUNDATIONAL TYPES
// ============================================================================

/** Unique identifiers */
export type PointId = string & { readonly brand: unique symbol };
export type SymptomId = string & { readonly brand: unique symbol };
export type SchoolId = string & { readonly brand: unique symbol };
export type MeridianId = string & { readonly brand: unique symbol };
export type InterpretationId = string & { readonly brand: unique symbol };

/** Factory functions for branded types */
export const createPointId = (id: string): PointId => id as PointId;
export const createSymptomId = (id: string): SymptomId => id as SymptomId;
export const createSchoolId = (id: string): SchoolId => id as SchoolId;
export const createMeridianId = (id: string): MeridianId => id as MeridianId;
export const createInterpretationId = (id: string): InterpretationId => id as InterpretationId;

/**
 * Confidence level - explicitly NOT a recommendation strength
 * Represents how well-documented/agreed-upon a mapping is
 */
export interface ConfidenceLevel {
  /** 0-1 scale: 0 = highly debated, 1 = strong consensus */
  value: number;
  /** Human-readable explanation of what this confidence means */
  explanation: string;
  /** Sources that support this confidence assessment */
  sources: string[];
}

/** 3D spatial coordinates */
export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

// ============================================================================
// ACUPRESSURE POINT MODEL
// ============================================================================

/**
 * A single acupressure point with full metadata
 * Points exist independently of interpretations
 */
export interface AcupressurePoint {
  id: PointId;

  /** Standard naming conventions */
  names: {
    /** Primary romanized name (e.g., "Hegu") */
    primary: string;
    /** Alphanumeric code (e.g., "LI4") */
    code: string;
    /** Chinese characters */
    chinese?: string;
    /** Alternative names across traditions */
    alternates: string[];
  };

  /** Anatomical location data */
  location: {
    /** 3D coordinates on body model (normalized 0-1 space) */
    position: Vector3D;
    /** Which body region */
    region: BodyRegion;
    /** Anatomical description for education */
    anatomicalDescription: string;
    /** How to physically locate this point */
    locatingMethod: string;
  };

  /** Meridian associations (can belong to multiple in some traditions) */
  meridians: {
    meridianId: MeridianId;
    schoolId: SchoolId;
    isPrimary: boolean;
  }[];

  /** Traditional category/element associations */
  traditionalAttributes: {
    element?: 'wood' | 'fire' | 'earth' | 'metal' | 'water';
    pointType?: 'source' | 'connecting' | 'accumulation' | 'alarm' | 'associated' | 'other';
    /** Some traditions assign different attributes */
    schoolSpecificAttributes: {
      schoolId: SchoolId;
      attributes: Record<string, string>;
    }[];
  };

  /** Safety and caution notes */
  cautions: {
    /** General precautions */
    general: string[];
    /** Pregnancy-specific notes */
    pregnancy?: string;
    /** Other contraindication categories */
    contraindications: string[];
  };
}

export type BodyRegion =
  | 'head'
  | 'face'
  | 'neck'
  | 'shoulder'
  | 'upper_arm'
  | 'forearm'
  | 'hand'
  | 'chest'
  | 'abdomen'
  | 'upper_back'
  | 'lower_back'
  | 'hip'
  | 'thigh'
  | 'lower_leg'
  | 'foot';

// ============================================================================
// MERIDIAN MODEL
// ============================================================================

export interface Meridian {
  id: MeridianId;

  names: {
    english: string;
    chinese?: string;
    abbreviation: string;
  };

  /** Element association in Five Element theory */
  element?: 'wood' | 'fire' | 'earth' | 'metal' | 'water';

  /** Yin/Yang classification */
  polarity?: 'yin' | 'yang';

  /** Path data for 3D rendering */
  pathPoints: Vector3D[];

  /** Color used in visualization */
  displayColor: string;
}

// ============================================================================
// SYMPTOM MODEL
// ============================================================================

/**
 * A symptom cluster - NOT a diagnosis
 * Symptoms are experiential descriptions, not medical conditions
 */
export interface SymptomCluster {
  id: SymptomId;

  /** User-facing label */
  label: string;

  /** Detailed description */
  description: string;

  /** Category for organization */
  category: SymptomCategory;

  /** Related symptom IDs for exploration */
  relatedSymptoms: SymptomId[];

  /**
   * Keywords for free-text matching
   * Used to map user input to structured symptoms
   */
  keywords: string[];

  /** Explicit disclaimer for this symptom type */
  disclaimer?: string;
}

export type SymptomCategory =
  | 'musculoskeletal'
  | 'digestive'
  | 'respiratory'
  | 'emotional'
  | 'sleep'
  | 'energy'
  | 'circulatory'
  | 'sensory'
  | 'other';

/**
 * User's symptom input state
 */
export interface SymptomInput {
  /** Raw text entered by user */
  freeText: string;
  /** Matched/selected symptom clusters */
  selectedClusters: SymptomId[];
  /** Symptoms extracted from free text */
  inferredSymptoms: {
    symptomId: SymptomId;
    matchConfidence: number;
    matchedKeyword: string;
  }[];
}

// ============================================================================
// SCHOOL/TRADITION MODEL
// ============================================================================

/**
 * A school or tradition of acupressure
 * Multiple schools can offer different interpretations
 */
export interface School {
  id: SchoolId;

  /** Display name */
  name: string;

  /** Brief description of this tradition */
  description: string;

  /** Historical/geographical origin */
  origin: string;

  /** Key distinguishing principles */
  principles: string[];

  /** Color used in visualization to distinguish schools */
  displayColor: string;

  /** Icon or symbol identifier */
  iconId?: string;
}

// ============================================================================
// INTERPRETATION MODEL - THE CORE COMPLEXITY
// ============================================================================

/**
 * An interpretation maps symptoms to points through a specific lens
 * This is where plurality and uncertainty are encoded
 */
export interface Interpretation {
  id: InterpretationId;

  /** Which school/tradition this interpretation comes from */
  schoolId: SchoolId;

  /** Which symptoms this interpretation addresses */
  forSymptoms: SymptomId[];

  /** The points suggested by this interpretation */
  pointMappings: PointMapping[];

  /** Overall confidence for this interpretation */
  confidence: ConfidenceLevel;

  /** The reasoning behind this interpretation */
  rationale: {
    /** Brief summary */
    summary: string;
    /** Detailed explanation for paid tier */
    detailed: string;
    /** Theoretical framework being applied */
    framework: string;
  };

  /** Known disagreements or alternative views */
  disagreements: {
    /** What aspect is debated */
    aspect: string;
    /** Alternative viewpoints */
    alternativeViews: string[];
    /** Why this matters for understanding */
    significance: string;
  }[];

  /** Historical or textual sources */
  sources: {
    title: string;
    author?: string;
    year?: string;
    relevance: string;
  }[];
}

/**
 * A single point within an interpretation
 */
export interface PointMapping {
  pointId: PointId;

  /** Why this point is included in this interpretation */
  rationale: string;

  /** Confidence specific to this point in this context */
  confidence: ConfidenceLevel;

  /** Is this a primary or supporting point in this interpretation */
  role: 'primary' | 'supporting' | 'optional';

  /**
   * Points that work together with this one in this interpretation
   * Encodes the "pattern" thinking of acupressure
   */
  sypirgisticWith: PointId[];
}

// ============================================================================
// INTERPRETATION COMPARISON MODEL
// ============================================================================

/**
 * Comparison data for multiple interpretations
 * Used to visualize overlap and divergence
 */
export interface InterpretationComparison {
  /** Symptoms being compared for */
  symptoms: SymptomId[];

  /** All interpretations for these symptoms */
  interpretations: InterpretationId[];

  /** Points that appear in ALL interpretations */
  consensus: {
    pointId: PointId;
    /** Average confidence across interpretations */
    consensusStrength: number;
  }[];

  /** Points that appear in SOME but not all interpretations */
  partial: {
    pointId: PointId;
    /** Which interpretations include this point */
    includedIn: InterpretationId[];
    /** Why there's disagreement */
    divergenceReason?: string;
  }[];

  /** Points unique to specific interpretations */
  unique: {
    pointId: PointId;
    interpretationId: InterpretationId;
    /** Why only this interpretation includes it */
    reason: string;
  }[];
}

// ============================================================================
// VISUALIZATION STATE
// ============================================================================

/**
 * State for 3D rendering
 */
export interface ViewportState {
  /** Camera position */
  cameraPosition: Vector3D;
  /** Camera target/look-at point */
  cameraTarget: Vector3D;
  /** Zoom level (1 = default) */
  zoom: number;

  /** Body model selection */
  bodyModel: 'neutral' | 'masculine' | 'feminine';

  /** Visible layers */
  layers: {
    skin: boolean;
    meridians: boolean;
    points: boolean;
    labels: boolean;
  };

  /** Which schools to show */
  visibleSchools: SchoolId[];

  /** Currently hovered point */
  hoveredPoint: PointId | null;

  /** Currently selected point */
  selectedPoint: PointId | null;

  /** Active interpretation being viewed */
  activeInterpretation: InterpretationId | null;
}

/**
 * Visual properties for a rendered point
 * Computed from interpretation data
 */
export interface PointVisualState {
  pointId: PointId;

  /** Base opacity (from confidence) */
  opacity: number;

  /** Glow intensity (from consensus strength) */
  glowIntensity: number;

  /** Size multiplier (from role: primary vs supporting) */
  sizeMultiplier: number;

  /** Colors from schools that include this point */
  schoolColors: string[];

  /** Is this point in consensus across visible interpretations */
  isConsensus: boolean;

  /** Is this point unique to one interpretation */
  isUnique: boolean;
}

// ============================================================================
// USER SESSION STATE
// ============================================================================

export type SubscriptionTier = 'free' | 'paid';

export interface UserSession {
  /** Subscription level */
  tier: SubscriptionTier;

  /** Has acknowledged the educational disclaimer */
  hasAcknowledgedDisclaimer: boolean;

  /** Number of explorations in this session (for free tier limits) */
  explorationCount: number;

  /** Preferences */
  preferences: {
    bodyModel: 'neutral' | 'masculine' | 'feminine';
    defaultSchools: SchoolId[];
    animationSpeed: 'slow' | 'normal' | 'fast';
  };
}

// ============================================================================
// FEATURE FLAGS FOR TIER GATING
// ============================================================================

export interface FeatureAccess {
  /** Maximum symptom clusters for free tier */
  maxSymptomClusters: number;
  /** Can see all schools or just primary */
  allSchoolsVisible: boolean;
  /** Can access detailed rationales */
  detailedRationales: boolean;
  /** Can see disagreement analysis */
  disagreementAnalysis: boolean;
  /** Can export/save explorations */
  exportEnabled: boolean;
  /** Can access comparative view */
  comparativeView: boolean;
}

export const FREE_TIER_ACCESS: FeatureAccess = {
  maxSymptomClusters: 2,
  allSchoolsVisible: false,
  detailedRationales: false,
  disagreementAnalysis: false,
  exportEnabled: false,
  comparativeView: false,
};

export const PAID_TIER_ACCESS: FeatureAccess = {
  maxSymptomClusters: Infinity,
  allSchoolsVisible: true,
  detailedRationales: true,
  disagreementAnalysis: true,
  exportEnabled: true,
  comparativeView: true,
};

// ============================================================================
// EDUCATIONAL CONTENT TYPES
// ============================================================================

export interface EducationalContent {
  id: string;

  /** Content type */
  type: 'theory' | 'disclaimer' | 'explainer' | 'uncertainty';

  /** Title */
  title: string;

  /** Content (markdown) */
  content: string;

  /** When to show this content */
  trigger: 'always' | 'first_visit' | 'on_demand' | 'contextual';

  /** Required tier to access */
  requiredTier: SubscriptionTier;
}
