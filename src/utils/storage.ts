import type { HistoryEntry, ScamAnalysisResult } from '../types/analysis';

const STORAGE_KEY = 'trustbreak_ai_history_v1';
const FAMILY_CONTACT_KEY = 'trustbreak_ai_family_contact_v1';
const MAX_HISTORY_ITEMS = 25;

export interface FamilyContact {
  name: string;
  phone: string;
}

export function getFamilyContact(): FamilyContact | null {
  try {
    const raw = localStorage.getItem(FAMILY_CONTACT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === 'object' &&
      'name' in parsed &&
      'phone' in parsed &&
      typeof (parsed as FamilyContact).name === 'string' &&
      typeof (parsed as FamilyContact).phone === 'string'
    ) {
      return {
        name: (parsed as FamilyContact).name.trim(),
        phone: (parsed as FamilyContact).phone.trim(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveFamilyContact(contact: FamilyContact): FamilyContact | null {
  const cleaned: FamilyContact = {
    name: contact.name.trim().slice(0, 60),
    phone: contact.phone.trim().slice(0, 24),
  };
  if (!cleaned.name && !cleaned.phone) {
    clearFamilyContact();
    return null;
  }
  try {
    localStorage.setItem(FAMILY_CONTACT_KEY, JSON.stringify(cleaned));
  } catch {
    // Ignore storage quota errors
  }
  return cleaned;
}

export function clearFamilyContact(): void {
  try {
    localStorage.removeItem(FAMILY_CONTACT_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Redacts sensitive numbers/codes (OTPs, PINs, card/account numbers, passwords)
 * before storing snippets or quotes in localStorage.
 */
export function redactSensitiveData(text: string): string {
  return text
    .replace(/\b(?:otp|pin|cvv|code|password|passcode)\s*[:=-]?\s*([^\s,.;]+)/gi, (match, secret) =>
      match.replace(secret, '[REDACTED]')
    )
    .replace(/\b\d{12,19}\b/g, '[REDACTED_NUMBER]')
    .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[REDACTED_NUMBER]');
}

function sanitizeResultForStorage(result: ScamAnalysisResult): ScamAnalysisResult {
  return {
    ...result,
    manipulationFingerprint: result.manipulationFingerprint.map((item) => ({
      ...item,
      suspiciousPhrase: redactSensitiveData(item.suspiciousPhrase),
    })),
    pressureTimeline: result.pressureTimeline.map((stage) => ({
      ...stage,
      evidenceQuote: stage.evidenceQuote ? redactSensitiveData(stage.evidenceQuote) : null,
    })),
  };
}

export function getHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is HistoryEntry =>
        Boolean(item && typeof item === 'object' && 'id' in item && 'result' in item)
    );
  } catch {
    return [];
  }
}

export function saveHistoryEntry(result: ScamAnalysisResult, rawSnippet: string): HistoryEntry[] {
  const existing = getHistory();
  const redactedSnippet = redactSensitiveData(rawSnippet.trim()).slice(0, 140);
  const snippet =
    redactedSnippet ||
    (result.channel === 'screenshot' ? 'Screenshot submission' : result.overallAssessment.headline);

  const sanitizedResult = sanitizeResultForStorage(result);

  const entry: HistoryEntry = {
    id: result.id,
    analyzedAt: result.analyzedAt,
    channel: result.channel,
    riskLevel: result.overallAssessment.riskLevel,
    headline: result.overallAssessment.headline,
    snippet,
    isFictionalDemo: result.isFictionalDemo,
    result: sanitizedResult,
  };

  const updated = [entry, ...existing.filter((e) => e.id !== entry.id)].slice(
    0,
    MAX_HISTORY_ITEMS
  );

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function clearHistory(): HistoryEntry[] {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return [];
}
