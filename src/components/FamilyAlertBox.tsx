import { useState, type FormEvent } from 'react';
import {
  Users,
  MessageSquare,
  PhoneCall,
  Copy,
  Check,
  Edit2,
  Share2,
  Send,
} from 'lucide-react';
import type { ScamAnalysisResult } from '../types/analysis';
import {
  getFamilyContact,
  saveFamilyContact,
  type FamilyContact,
} from '../utils/storage';

interface FamilyAlertBoxProps {
  result?: ScamAnalysisResult | null;
  urgent?: boolean;
}

function normalizePhoneForWhatsApp(phone: string): string {
  const trimmed = phone.trim();
  let digits = trimmed.replace(/[^\d]/g, '').replace(/^0+/, '');
  if (digits.length === 10) {
    digits = `91${digits}`;
  }
  return digits;
}

function normalizePhoneForCallSms(phone: string): string {
  const trimmed = phone.trim();
  if (trimmed.startsWith('+')) {
    return `+${trimmed.slice(1).replace(/[^\d]/g, '')}`;
  }
  const digits = trimmed.replace(/[^\d]/g, '');
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  return digits;
}

export function FamilyAlertBox({ result, urgent = false }: FamilyAlertBoxProps) {
  const [contact, setContact] = useState<FamilyContact | null>(() => getFamilyContact());
  const [isEditing, setIsEditing] = useState<boolean>(() => !getFamilyContact()?.phone);
  const [nameInput, setNameInput] = useState<string>(() => getFamilyContact()?.name || '');
  const [phoneInput, setPhoneInput] = useState<string>(() => getFamilyContact()?.phone || '');
  const [copied, setCopied] = useState(false);

  const alertMessage = result
    ? `SAFETY ALERT (TRUSTBREAK AI): I just checked a suspicious ${result.channel} message flagged as ${result.overallAssessment.riskLevel}. ${result.overallAssessment.headline}. They are asking for: ${result.interventionEngine.dangerousRequestedAction}. Please call me before I do anything.`
    : 'SAFETY ALERT (TRUSTBREAK AI): Someone is pressuring me on a call or message to send money or share personal details. Please call me right now before I do anything.';

  const waDigits = contact?.phone ? normalizePhoneForWhatsApp(contact.phone) : '';
  const telNumber = contact?.phone ? normalizePhoneForCallSms(contact.phone) : '';
  const whatsappUrl = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(alertMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(alertMessage)}`;
  const smsUrl = telNumber
    ? `sms:${telNumber}?body=${encodeURIComponent(alertMessage)}`
    : `sms:?body=${encodeURIComponent(alertMessage)}`;

  const handleSaveContact = (e: FormEvent) => {
    e.preventDefault();
    const saved = saveFamilyContact({ name: nameInput, phone: phoneInput });
    setContact(saved);
    if (saved?.phone) {
      setIsEditing(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(alertMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'TRUSTBREAK AI Safety Alert',
          text: alertMessage,
        });
      } catch {
        // User cancelled or share unavailable
      }
    } else {
      await handleCopy();
    }
  };

  return (
    <section
      className={`rounded-lg border border-[#E1E6ED] p-5 sm:p-6 space-y-4 ${
        urgent ? 'border-l-4 border-l-[#B42332] bg-[#FCEBEC]' : 'bg-[#EEF4FA]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Users
            className={`h-5 w-5 shrink-0 mt-0.5 stroke-[1.75] ${
              urgent ? 'text-[#B42332]' : 'text-[#3157A4]'
            }`}
          />
          <div className="space-y-0.5">
            <p
              className={`text-xs font-bold uppercase tracking-wider ${
                urgent ? 'text-[#B42332]' : 'text-[#3157A4]'
              }`}
            >
              Immediate Family Alert
            </p>
            <h3 className="text-base font-bold text-[#202C43]">
              {contact?.name
                ? `Alert ${contact.name} right now`
                : 'Alert an immediate family member'}
            </h3>
            <p className="text-sm text-[#697586]">
              Scammers try to rush you while you are alone. Send this alert to a family member
              before doing anything.
            </p>
          </div>
        </div>

        {contact?.phone && !isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#E1E6ED] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#3157A4] hover:bg-[#FAF9F6] cursor-pointer"
          >
            <Edit2 className="h-3.5 w-3.5 stroke-[1.75]" />
            <span>Change Contact</span>
          </button>
        )}
      </div>

      {/* Save / Edit Immediate Family Contact */}
      {isEditing && (
        <form
          onSubmit={handleSaveContact}
          className="rounded-md border border-[#E1E6ED] bg-[#FFFFFF] p-4 space-y-3"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-[#697586]">
            Save Immediate Family Contact (stored only on this device)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Name (e.g. Son, Daughter, Spouse)"
              className="min-h-[44px] rounded-md border border-[#E1E6ED] bg-[#FAF9F6] px-3 py-2 text-sm text-[#202C43] placeholder-[#697586]"
            />
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="Phone with country code (e.g. 919876543210)"
              className="min-h-[44px] rounded-md border border-[#E1E6ED] bg-[#FAF9F6] px-3 py-2 text-sm text-[#202C43] placeholder-[#697586]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="min-h-[40px] rounded-md bg-[#3157A4] px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#274685] cursor-pointer"
            >
              Save Family Contact
            </button>
            {contact?.phone && (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="min-h-[40px] rounded-md border border-[#E1E6ED] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#697586] cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {/* Pre-filled Alert Preview */}
      <div className="rounded-md border border-[#E1E6ED] bg-[#FFFFFF] p-3.5 text-sm text-[#202C43]">
        “{alertMessage}”
      </div>

      {/* 1-Tap Send Buttons */}
      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#237A50] px-4 py-2 text-sm font-semibold text-[#FFFFFF] hover:bg-[#1b613f]"
        >
          <Send className="h-4 w-4 stroke-[1.75]" />
          <span>Send WhatsApp Alert</span>
        </a>

        <a
          href={smsUrl}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#3157A4] px-4 py-2 text-sm font-semibold text-[#FFFFFF] hover:bg-[#274685]"
        >
          <MessageSquare className="h-4 w-4 stroke-[1.75]" />
          <span>Send SMS Alert</span>
        </a>

        {telNumber && (
          <a
            href={`tel:${telNumber}`}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#B42332]/35 bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#B42332] hover:bg-[#FCEBEC]"
          >
            <PhoneCall className="h-4 w-4 stroke-[1.75]" />
            <span>Call {contact?.name || 'Family'}</span>
          </a>
        )}

        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#E1E6ED] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#202C43] hover:bg-[#FAF9F6] cursor-pointer"
        >
          <Share2 className="h-4 w-4 stroke-[1.75]" />
          <span>Share</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#E1E6ED] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#3157A4] hover:bg-[#FAF9F6] cursor-pointer"
        >
          {copied ? <Check className="h-4 w-4 stroke-[1.75]" /> : <Copy className="h-4 w-4 stroke-[1.75]" />}
          <span>{copied ? 'Copied!' : 'Copy Alert'}</span>
        </button>
      </div>

      <p className="text-xs text-[#697586]">
        Tapping Send opens WhatsApp, SMS, or your Phone app so you can send the alert directly.
      </p>
    </section>
  );
}
