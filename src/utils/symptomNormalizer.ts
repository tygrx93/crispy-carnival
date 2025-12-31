/**
 * Symptom Normalizer
 *
 * Maps free-text user input to structured symptom clusters.
 * Uses keyword matching with confidence scoring.
 *
 * Note: This is educational matching, not medical diagnosis.
 */

import symptomsData from '../data/symptoms.json';
import type { SymptomId } from '../types';
import { createSymptomId } from '../types';

interface SymptomMatch {
  symptomId: SymptomId;
  matchConfidence: number;
  matchedKeyword: string;
}

interface SymptomClusterData {
  id: string;
  label: string;
  keywords: string[];
}

/**
 * Normalize text for matching
 */
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Calculate match score between input and keyword
 * Returns 0-1 confidence score
 */
function calculateMatchScore(input: string, keyword: string): number {
  const normalizedInput = normalizeText(input);
  const normalizedKeyword = normalizeText(keyword);

  // Exact match
  if (normalizedInput === normalizedKeyword) {
    return 1.0;
  }

  // Input contains keyword exactly
  if (normalizedInput.includes(normalizedKeyword)) {
    return 0.9;
  }

  // Keyword contains input (partial match)
  if (normalizedKeyword.includes(normalizedInput) && normalizedInput.length > 3) {
    return 0.7;
  }

  // Word-level matching
  const inputWords = normalizedInput.split(' ');
  const keywordWords = normalizedKeyword.split(' ');

  const matchingWords = keywordWords.filter((kw) =>
    inputWords.some((iw) => iw === kw || (iw.length > 3 && kw.includes(iw)))
  );

  if (matchingWords.length > 0) {
    return 0.5 + (matchingWords.length / keywordWords.length) * 0.3;
  }

  return 0;
}

/**
 * Find symptom clusters that match the user's free text input
 */
export function findMatchingSymptoms(
  freeText: string,
  minConfidence: number = 0.5
): SymptomMatch[] {
  if (!freeText.trim()) {
    return [];
  }

  const clusters = symptomsData.symptomClusters as SymptomClusterData[];
  const matches: SymptomMatch[] = [];

  for (const cluster of clusters) {
    let bestMatch = { confidence: 0, keyword: '' };

    for (const keyword of cluster.keywords) {
      const score = calculateMatchScore(freeText, keyword);
      if (score > bestMatch.confidence) {
        bestMatch = { confidence: score, keyword };
      }
    }

    if (bestMatch.confidence >= minConfidence) {
      matches.push({
        symptomId: createSymptomId(cluster.id),
        matchConfidence: bestMatch.confidence,
        matchedKeyword: bestMatch.keyword,
      });
    }
  }

  // Sort by confidence descending
  return matches.sort((a, b) => b.matchConfidence - a.matchConfidence);
}

/**
 * Get symptom cluster by ID
 */
export function getSymptomCluster(id: SymptomId) {
  return symptomsData.symptomClusters.find((c) => c.id === id);
}

/**
 * Get all symptom clusters
 */
export function getAllSymptomClusters() {
  return symptomsData.symptomClusters;
}

/**
 * Get symptom categories
 */
export function getSymptomCategories() {
  return symptomsData.categories;
}

/**
 * Get clusters by category
 */
export function getClustersByCategory(categoryId: string) {
  return symptomsData.symptomClusters.filter((c) => c.category === categoryId);
}
