// Main PII Detection orchestrator
import { PIIEntity, PIIType } from '../types'
import { findAllPatternMatches, PatternMatch } from './patterns'
import { extractNamedEntities, NERMatch } from './nerEngine'

interface RawDetection {
  value: string
  start: number
  end: number
  type: PIIType
  confidence: number
  source: 'pattern' | 'ner'
}

// Merge overlapping detections, preferring higher confidence
function mergeDetections(detections: RawDetection[]): RawDetection[] {
  if (detections.length === 0) return []

  // Sort by start position
  const sorted = [...detections].sort((a, b) => a.start - b.start)
  const merged: RawDetection[] = [sorted[0]]

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i]
    const last = merged[merged.length - 1]

    // Check for overlap
    if (current.start < last.end) {
      // Keep the one with higher confidence, or the longer one if equal
      if (current.confidence > last.confidence ||
          (current.confidence === last.confidence &&
           (current.end - current.start) > (last.end - last.start))) {
        merged[merged.length - 1] = current
      }
      // Otherwise keep the existing one
    } else {
      merged.push(current)
    }
  }

  return merged
}

// Generate a unique ID for an entity
function generateEntityId(type: PIIType, value: string): string {
  // Simple hash for consistency
  let hash = 0
  const str = `${type}:${value.toLowerCase()}`
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return `${type.toLowerCase()}_${Math.abs(hash).toString(36)}`
}

// Main detection function
export function detectPII(text: string): PIIEntity[] {
  const detections: RawDetection[] = []

  // 1. Run regex pattern matching
  const patternMatches = findAllPatternMatches(text)

  for (const [type, matches] of patternMatches) {
    for (const match of matches) {
      detections.push({
        value: match.value,
        start: match.start,
        end: match.end,
        type: type as PIIType,
        confidence: 0.95, // High confidence for regex matches
        source: 'pattern',
      })
    }
  }

  // 2. Run NER for names and organizations
  const nerMatches = extractNamedEntities(text)

  for (const match of nerMatches) {
    detections.push({
      value: match.value,
      start: match.start,
      end: match.end,
      type: match.type,
      confidence: match.confidence,
      source: 'ner',
    })
  }

  // 3. Merge overlapping detections
  const merged = mergeDetections(detections)

  // 4. Convert to PIIEntity format (placeholder will be added by masker)
  return merged.map(d => ({
    id: generateEntityId(d.type, d.value),
    type: d.type,
    value: d.value,
    placeholder: '', // Will be filled by masker
    startIndex: d.start,
    endIndex: d.end,
    confidence: d.confidence,
  }))
}

// Utility: highlight PII in text for display
export function highlightPII(text: string, entities: PIIEntity[]): string {
  if (entities.length === 0) return text

  // Sort by position descending to replace from end
  const sorted = [...entities].sort((a, b) => b.startIndex - a.startIndex)

  let result = text
  for (const entity of sorted) {
    const before = result.slice(0, entity.startIndex)
    const after = result.slice(entity.endIndex)
    const highlighted = `<mark class="pii-highlight pii-${entity.type.toLowerCase()}">${entity.value}</mark>`
    result = before + highlighted + after
  }

  return result
}
