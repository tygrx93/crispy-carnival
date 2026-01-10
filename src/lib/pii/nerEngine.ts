// NER Engine using Compromise.js for names and organizations
import nlp from 'compromise'

export interface NERMatch {
  value: string
  start: number
  end: number
  type: 'PERSON' | 'COMPANY'
  confidence: number
}

// Common company suffixes to boost detection
const COMPANY_SUFFIXES = [
  'Inc', 'Inc.', 'LLC', 'Corp', 'Corp.', 'Corporation', 'Ltd', 'Ltd.',
  'Limited', 'Co', 'Co.', 'Company', 'Group', 'Holdings', 'Partners',
  'Technologies', 'Tech', 'Solutions', 'Services', 'Industries',
  'Enterprises', 'International', 'Global', 'Labs', 'Studio', 'Studios',
]

// Common titles that precede names
const NAME_TITLES = ['Mr', 'Mrs', 'Ms', 'Miss', 'Dr', 'Prof', 'Sir', 'Madam']

// Find position of a term in original text
function findTermPosition(text: string, term: string, startFrom: number = 0): { start: number; end: number } | null {
  const index = text.indexOf(term, startFrom)
  if (index === -1) return null
  return { start: index, end: index + term.length }
}

// Extract people names using Compromise.js
export function extractPeople(text: string): NERMatch[] {
  const doc = nlp(text)
  const people = doc.people().out('array') as string[]

  const matches: NERMatch[] = []
  let searchFrom = 0

  for (const person of people) {
    const pos = findTermPosition(text, person, searchFrom)
    if (pos) {
      // Check for title prefix to adjust confidence
      const hasTitle = NAME_TITLES.some(title => {
        const beforeText = text.slice(Math.max(0, pos.start - 10), pos.start)
        return beforeText.includes(title)
      })

      matches.push({
        value: person,
        start: pos.start,
        end: pos.end,
        type: 'PERSON',
        confidence: hasTitle ? 0.95 : 0.8,
      })
      searchFrom = pos.end
    }
  }

  return matches
}

// Extract organization names using Compromise.js + heuristics
export function extractOrganizations(text: string): NERMatch[] {
  const doc = nlp(text)
  const orgs = doc.organizations().out('array') as string[]

  const matches: NERMatch[] = []
  let searchFrom = 0

  for (const org of orgs) {
    const pos = findTermPosition(text, org, searchFrom)
    if (pos) {
      const hasSuffix = COMPANY_SUFFIXES.some(suffix =>
        org.endsWith(suffix) || org.endsWith(suffix + '.')
      )

      matches.push({
        value: org,
        start: pos.start,
        end: pos.end,
        type: 'COMPANY',
        confidence: hasSuffix ? 0.95 : 0.75,
      })
      searchFrom = pos.end
    }
  }

  // Also look for company suffix patterns not caught by NER
  for (const suffix of COMPANY_SUFFIXES) {
    const pattern = new RegExp(`\\b([A-Z][a-zA-Z]*(?:\\s+[A-Z][a-zA-Z]*)*\\s+${suffix}\\.?)\\b`, 'g')
    let match
    while ((match = pattern.exec(text)) !== null) {
      const value = match[1]
      // Check if we already have this
      const exists = matches.some(m =>
        m.start === match.index ||
        (m.start <= match.index && m.end >= match.index + value.length)
      )
      if (!exists) {
        matches.push({
          value,
          start: match.index,
          end: match.index + value.length,
          type: 'COMPANY',
          confidence: 0.9,
        })
      }
    }
  }

  return matches
}

// Combined NER extraction
export function extractNamedEntities(text: string): NERMatch[] {
  const people = extractPeople(text)
  const orgs = extractOrganizations(text)

  // Merge and sort by position, removing overlaps
  const all = [...people, ...orgs].sort((a, b) => a.start - b.start)

  const result: NERMatch[] = []
  let lastEnd = -1

  for (const match of all) {
    // Skip if overlapping with previous match
    if (match.start < lastEnd) continue
    result.push(match)
    lastEnd = match.end
  }

  return result
}
