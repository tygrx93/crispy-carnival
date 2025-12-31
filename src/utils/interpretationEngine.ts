/**
 * Interpretation Engine
 *
 * Maps symptom sets to multiple interpretations from different schools.
 * Computes overlap, divergence, and consensus across traditions.
 *
 * This engine SURFACES interpretations - it does NOT recommend.
 */

import interpretationsData from '../data/interpretations.json';
import pointsData from '../data/points.json';
import schoolsData from '../data/schools.json';
import type {
  SymptomId,
  SchoolId,
  PointId,
  InterpretationId,
  PointVisualState,
} from '../types';
import { createInterpretationId, createPointId, createSchoolId } from '../types';

interface RawInterpretation {
  id: string;
  schoolId: string;
  forSymptoms: string[];
  pointMappings: {
    pointId: string;
    rationale: string;
    confidence: {
      value: number;
      explanation: string;
      sources: string[];
    };
    role: 'primary' | 'supporting' | 'optional';
    synergisticWith?: string[];
  }[];
  confidence: {
    value: number;
    explanation: string;
    sources: string[];
  };
  rationale: {
    summary: string;
    detailed: string;
    framework: string;
  };
  disagreements: {
    aspect: string;
    alternativeViews: string[];
    significance: string;
  }[];
  sources: {
    title: string;
    author?: string;
    year?: string;
    relevance: string;
  }[];
}

/**
 * Find all interpretations that address the given symptoms
 */
export function findInterpretationsForSymptoms(
  symptoms: SymptomId[]
): InterpretationId[] {
  if (symptoms.length === 0) {
    return [];
  }

  const rawInterpretations = interpretationsData.interpretations as RawInterpretation[];
  const symptomStrings = symptoms.map((s) => s.toString());

  return rawInterpretations
    .filter((interp) =>
      interp.forSymptoms.some((s) => symptomStrings.includes(s))
    )
    .map((interp) => createInterpretationId(interp.id));
}

/**
 * Get interpretation by ID
 */
export function getInterpretation(id: InterpretationId) {
  const raw = (interpretationsData.interpretations as RawInterpretation[]).find(
    (i) => i.id === id.toString()
  );
  return raw || null;
}

/**
 * Get all interpretations for given IDs
 */
export function getInterpretations(ids: InterpretationId[]) {
  return ids.map(getInterpretation).filter(Boolean);
}

/**
 * Get school by ID
 */
export function getSchool(id: SchoolId | string) {
  return schoolsData.schools.find((s) => s.id === id.toString());
}

/**
 * Get all schools
 */
export function getAllSchools() {
  return schoolsData.schools;
}

/**
 * Get point by ID
 */
export function getPoint(id: PointId | string) {
  return pointsData.points.find((p) => p.id === id.toString());
}

/**
 * Get all points
 */
export function getAllPoints() {
  return pointsData.points;
}

/**
 * Compute comparison data for multiple interpretations
 */
export interface InterpretationComparison {
  symptoms: SymptomId[];
  interpretations: InterpretationId[];
  consensus: {
    pointId: PointId;
    consensusStrength: number;
    schools: SchoolId[];
    avgConfidence: number;
  }[];
  partial: {
    pointId: PointId;
    includedIn: { interpretationId: InterpretationId; schoolId: SchoolId }[];
    divergenceReason?: string;
  }[];
  unique: {
    pointId: PointId;
    interpretationId: InterpretationId;
    schoolId: SchoolId;
    reason: string;
  }[];
}

export function computeInterpretationComparison(
  symptoms: SymptomId[],
  interpretationIds: InterpretationId[],
  visibleSchools: SchoolId[]
): InterpretationComparison {
  const interpretations = getInterpretations(interpretationIds).filter(
    (i) => i && visibleSchools.some((s) => s.toString() === i.schoolId)
  );

  // Count point occurrences across interpretations
  const pointCounts = new Map<
    string,
    {
      interpretations: { id: InterpretationId; schoolId: SchoolId; confidence: number }[];
    }
  >();

  for (const interp of interpretations) {
    if (!interp) continue;

    for (const pm of interp.pointMappings) {
      const existing = pointCounts.get(pm.pointId) || { interpretations: [] };
      existing.interpretations.push({
        id: createInterpretationId(interp.id),
        schoolId: createSchoolId(interp.schoolId),
        confidence: pm.confidence.value,
      });
      pointCounts.set(pm.pointId, existing);
    }
  }

  const consensus: InterpretationComparison['consensus'] = [];
  const partial: InterpretationComparison['partial'] = [];
  const unique: InterpretationComparison['unique'] = [];

  const totalInterpretations = interpretations.length;

  for (const [pointId, data] of pointCounts) {
    const pointIdTyped = createPointId(pointId);

    if (data.interpretations.length === totalInterpretations && totalInterpretations > 1) {
      // Consensus - appears in all interpretations
      const avgConfidence =
        data.interpretations.reduce((sum, i) => sum + i.confidence, 0) /
        data.interpretations.length;

      consensus.push({
        pointId: pointIdTyped,
        consensusStrength: data.interpretations.length / totalInterpretations,
        schools: data.interpretations.map((i) => i.schoolId),
        avgConfidence,
      });
    } else if (data.interpretations.length === 1) {
      // Unique - only in one interpretation
      const interp = data.interpretations[0];
      const fullInterp = getInterpretation(interp.id);
      const pm = fullInterp?.pointMappings.find((p) => p.pointId === pointId);

      unique.push({
        pointId: pointIdTyped,
        interpretationId: interp.id,
        schoolId: interp.schoolId,
        reason: pm?.rationale || 'School-specific selection',
      });
    } else {
      // Partial - in some but not all
      partial.push({
        pointId: pointIdTyped,
        includedIn: data.interpretations.map((i) => ({
          interpretationId: i.id,
          schoolId: i.schoolId,
        })),
        divergenceReason: 'Different schools emphasize different points for this pattern',
      });
    }
  }

  return {
    symptoms,
    interpretations: interpretationIds,
    consensus: consensus.sort((a, b) => b.avgConfidence - a.avgConfidence),
    partial,
    unique,
  };
}

/**
 * Compute visual state for all points based on interpretations
 */
export function computePointVisualStates(
  interpretationIds: InterpretationId[],
  visibleSchools: SchoolId[],
  comparison: InterpretationComparison
): Map<string, PointVisualState> {
  const states = new Map<string, PointVisualState>();

  // Process consensus points
  for (const c of comparison.consensus) {
    states.set(c.pointId.toString(), {
      pointId: c.pointId,
      opacity: Math.min(0.4 + c.avgConfidence * 0.6, 1),
      glowIntensity: c.consensusStrength,
      sizeMultiplier: 1.3,
      schoolColors: c.schools.map((s) => getSchool(s)?.displayColor || '#ffffff'),
      isConsensus: true,
      isUnique: false,
    });
  }

  // Process partial points
  for (const p of comparison.partial) {
    const schools = p.includedIn.map((i) => i.schoolId);
    states.set(p.pointId.toString(), {
      pointId: p.pointId,
      opacity: 0.6,
      glowIntensity: 0.5,
      sizeMultiplier: 1.1,
      schoolColors: schools.map((s) => getSchool(s)?.displayColor || '#ffffff'),
      isConsensus: false,
      isUnique: false,
    });
  }

  // Process unique points
  for (const u of comparison.unique) {
    const school = getSchool(u.schoolId);
    states.set(u.pointId.toString(), {
      pointId: u.pointId,
      opacity: 0.5,
      glowIntensity: 0.3,
      sizeMultiplier: 1.0,
      schoolColors: [school?.displayColor || '#ffffff'],
      isConsensus: false,
      isUnique: true,
    });
  }

  return states;
}

/**
 * Get all points from active interpretations
 */
export function getActivePoints(
  interpretationIds: InterpretationId[],
  visibleSchools: SchoolId[]
): PointId[] {
  const points = new Set<string>();

  for (const id of interpretationIds) {
    const interp = getInterpretation(id);
    if (!interp) continue;
    if (!visibleSchools.some((s) => s.toString() === interp.schoolId)) continue;

    for (const pm of interp.pointMappings) {
      points.add(pm.pointId);
    }
  }

  return Array.from(points).map(createPointId);
}
