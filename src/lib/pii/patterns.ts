// Regex patterns for structured PII detection

export const patterns = {
  // Email: standard email format
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,

  // Phone: various formats
  phone: /\b(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}\b/g,

  // SSN: XXX-XX-XXXX format
  ssn: /\b\d{3}-\d{2}-\d{4}\b/g,

  // Credit card: 16 digits with optional separators
  creditCard: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,

  // Account numbers: generic pattern for bank accounts
  accountNumber: /\b(?:account|acct|a\/c)[\s#:]*\d{6,12}\b/gi,

  // Date of birth patterns
  dateOfBirth: /\b(?:born|dob|birth(?:day|date)?)[:\s]+(?:\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\w+\s+\d{1,2},?\s+\d{4})\b/gi,

  // Dates: MM/DD/YYYY, DD-MM-YYYY, Month DD, YYYY
  date: /\b(?:\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2},?\s+\d{4})\b/gi,

  // Financial amounts: $X,XXX.XX format
  financial: /\$[\d,]+(?:\.\d{2})?\b|\b\d{1,3}(?:,\d{3})+(?:\.\d{2})?\s*(?:dollars?|USD)\b/gi,

  // US Address: Street number + street name + type
  streetAddress: /\b\d{1,5}\s+(?:[A-Z][a-z]+\s*)+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Court|Ct|Way|Circle|Cir|Place|Pl)\b\.?/gi,

  // ZIP codes (standalone, often part of address)
  zipCode: /\b\d{5}(?:-\d{4})?\b/g,

  // City, State ZIP pattern
  cityStateZip: /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*,\s*[A-Z]{2}\s+\d{5}(?:-\d{4})?\b/g,
}

// Match result with position info
export interface PatternMatch {
  value: string
  start: number
  end: number
  pattern: string
}

// Find all matches for a pattern in text
export function findPatternMatches(
  text: string,
  pattern: RegExp,
  patternName: string
): PatternMatch[] {
  const matches: PatternMatch[] = []
  const regex = new RegExp(pattern.source, pattern.flags)

  let match
  while ((match = regex.exec(text)) !== null) {
    matches.push({
      value: match[0],
      start: match.index,
      end: match.index + match[0].length,
      pattern: patternName,
    })
  }

  return matches
}

// Find all structured PII in text
export function findAllPatternMatches(text: string): Map<string, PatternMatch[]> {
  const results = new Map<string, PatternMatch[]>()

  results.set('EMAIL', findPatternMatches(text, patterns.email, 'email'))
  results.set('PHONE', findPatternMatches(text, patterns.phone, 'phone'))
  results.set('ACCOUNT', [
    ...findPatternMatches(text, patterns.ssn, 'ssn'),
    ...findPatternMatches(text, patterns.creditCard, 'creditCard'),
    ...findPatternMatches(text, patterns.accountNumber, 'accountNumber'),
  ])
  results.set('DATE', [
    ...findPatternMatches(text, patterns.dateOfBirth, 'dateOfBirth'),
    ...findPatternMatches(text, patterns.date, 'date'),
  ])
  results.set('FINANCIAL', findPatternMatches(text, patterns.financial, 'financial'))
  results.set('ADDRESS', [
    ...findPatternMatches(text, patterns.streetAddress, 'streetAddress'),
    ...findPatternMatches(text, patterns.cityStateZip, 'cityStateZip'),
  ])

  return results
}
