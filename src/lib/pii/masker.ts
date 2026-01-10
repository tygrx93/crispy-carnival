// Masking and de-masking logic
import { PIIEntity, PIIMapping, PIIType, DetectionResult } from '../types'
import { detectPII } from './detector'

// Storage key for localStorage
const MAPPING_STORAGE_KEY = 'pii-guard-mappings'

// Counter for generating placeholder numbers
const typeCounters: Map<PIIType, number> = new Map()

// Load existing mappings from localStorage
export function loadMappings(): PIIMapping[] {
  try {
    const stored = localStorage.getItem(MAPPING_STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (e) {
    console.error('Failed to load mappings:', e)
  }
  return []
}

// Save mappings to localStorage
export function saveMappings(mappings: PIIMapping[]): void {
  try {
    localStorage.setItem(MAPPING_STORAGE_KEY, JSON.stringify(mappings))
  } catch (e) {
    console.error('Failed to save mappings:', e)
  }
}

// Clear all mappings
export function clearMappings(): void {
  localStorage.removeItem(MAPPING_STORAGE_KEY)
  typeCounters.clear()
}

// Initialize counters from existing mappings
function initializeCounters(mappings: PIIMapping[]): void {
  typeCounters.clear()

  for (const mapping of mappings) {
    const match = mapping.placeholder.match(/\[([A-Z]+)_(\d+)\]/)
    if (match) {
      const type = match[1] as PIIType
      const num = parseInt(match[2], 10)
      const current = typeCounters.get(type) || 0
      if (num >= current) {
        typeCounters.set(type, num + 1)
      }
    }
  }
}

// Get or create a placeholder for a value
function getOrCreatePlaceholder(
  value: string,
  type: PIIType,
  mappings: PIIMapping[]
): { placeholder: string; mapping: PIIMapping; isNew: boolean } {
  // Normalize value for comparison (case-insensitive, trimmed)
  const normalizedValue = value.trim().toLowerCase()

  // Check if we already have a mapping for this value
  const existing = mappings.find(m =>
    m.type === type && m.original.toLowerCase() === normalizedValue
  )

  if (existing) {
    // Update lastUsed
    existing.lastUsed = Date.now()
    return { placeholder: existing.placeholder, mapping: existing, isNew: false }
  }

  // Create new placeholder
  const count = typeCounters.get(type) || 1
  typeCounters.set(type, count + 1)
  const placeholder = `[${type}_${count}]`

  const newMapping: PIIMapping = {
    id: `${type.toLowerCase()}_${count}_${Date.now()}`,
    type,
    original: value.trim(),
    placeholder,
    createdAt: Date.now(),
    lastUsed: Date.now(),
  }

  return { placeholder, mapping: newMapping, isNew: true }
}

// Main masking function
export function maskText(text: string, existingMappings?: PIIMapping[]): DetectionResult {
  // Load or use provided mappings
  const mappings = existingMappings || loadMappings()
  initializeCounters(mappings)

  // Detect PII entities
  const entities = detectPII(text)

  if (entities.length === 0) {
    return {
      entities: [],
      maskedText: text,
      mappingsUsed: [],
    }
  }

  // Process entities and create/retrieve placeholders
  const newMappings: PIIMapping[] = []
  const usedMappings: PIIMapping[] = []

  for (const entity of entities) {
    const { placeholder, mapping, isNew } = getOrCreatePlaceholder(
      entity.value,
      entity.type,
      mappings
    )
    entity.placeholder = placeholder
    usedMappings.push(mapping)
    if (isNew) {
      newMappings.push(mapping)
      mappings.push(mapping)
    }
  }

  // Replace PII in text (from end to preserve indices)
  const sortedEntities = [...entities].sort((a, b) => b.startIndex - a.startIndex)
  let maskedText = text

  for (const entity of sortedEntities) {
    const before = maskedText.slice(0, entity.startIndex)
    const after = maskedText.slice(entity.endIndex)
    maskedText = before + entity.placeholder + after
  }

  // Save updated mappings
  if (newMappings.length > 0) {
    saveMappings(mappings)
  }

  return {
    entities,
    maskedText,
    mappingsUsed: usedMappings,
  }
}

// De-mask text by replacing placeholders with original values
export function demaskText(text: string, mappings?: PIIMapping[]): string {
  const allMappings = mappings || loadMappings()

  if (allMappings.length === 0) return text

  let result = text

  // Sort mappings by placeholder length (longest first) to avoid partial replacements
  const sortedMappings = [...allMappings].sort(
    (a, b) => b.placeholder.length - a.placeholder.length
  )

  for (const mapping of sortedMappings) {
    // Handle exact placeholder match
    result = result.split(mapping.placeholder).join(mapping.original)

    // Handle possessive forms: [PERSON_1]'s, [PERSON_1]'s
    const possessivePatterns = [
      `${mapping.placeholder}'s`,
      `${mapping.placeholder}'s`,
      `${mapping.placeholder}'`,
    ]

    for (const pattern of possessivePatterns) {
      if (result.includes(pattern)) {
        result = result.split(pattern).join(`${mapping.original}'s`)
      }
    }

    // Handle lowercase variations (in case AI changes case)
    const lowerPlaceholder = mapping.placeholder.toLowerCase()
    if (result.includes(lowerPlaceholder)) {
      result = result.split(lowerPlaceholder).join(mapping.original)
    }
  }

  return result
}

// Get current mappings without modifying them
export function getCurrentMappings(): PIIMapping[] {
  return loadMappings()
}
