import { useState, useRef, useEffect, type ChangeEvent, type FormEvent } from 'react';
import {
  MessageSquare,
  Mail,
  PhoneCall,
  Image as ImageIcon,
  Upload,
  X,
  Search,
  AlertCircle,
  Loader2,
  ShieldCheck,
  OctagonAlert,
  CheckCircle2,
} from 'lucide-react';
import type { InputChannel, ScamAnalysisResult } from '../types/analysis';
import { analyzeSubmission, type HealthStatus } from '../utils/api';
import type { AnalyzeMode } from './LandingPage';

interface AnalysisWorkspaceProps {
  health: HealthStatus;
  initialMode?: AnalyzeMode;
  onAnalysisComplete: (result: ScamAnalysisResult, snippet: string) => void;
  onEnterEscapeMode: () => void;
}

interface LiveSituationOption {
  id: string;
  label: string;
  guidance: string;
  sampleDescription: string;
}

const LIVE_SITUATIONS: LiveSituationOption[] = [
  {
    id: 'legal_trouble',
    label: "They say I'm in legal trouble.",
    guidance:
      'Real police, courts, and CBI never conduct "digital arrests" or demand money over phone or video calls.',
    sampleDescription:
      'A caller says I am in legal trouble and under investigation or digital arrest, and threatens me not to hang up.',
  },
  {
    id: 'bank_blocked',
    label: 'They say my bank account will be blocked.',
    guidance:
      'Banks never ask for OTPs, PINs, or urgent payments over a call or link to keep your account open.',
    sampleDescription:
      'They say my bank account or KYC will be blocked today unless I verify immediately.',
  },
  {
    id: 'pay_immediately',
    label: 'They say I must pay immediately.',
    guidance:
      'Extreme urgency to pay right now is one of the strongest signs of a scam. Pause before sending any money.',
    sampleDescription:
      'They are pressuring me to transfer money or pay a fee immediately without waiting.',
  },
  {
    id: 'asking_otp',
    label: 'They are asking for my OTP or PIN.',
    guidance:
      'Never share an OTP, UPI PIN, ATM PIN, or password with anyone—even if they claim to be from your bank.',
    sampleDescription:
      'They are asking me to share my 6-digit OTP, PIN, or banking password to complete verification.',
  },
  {
    id: 'keep_secret',
    label: 'They say I must keep this secret.',
    guidance:
      'Scammers tell you not to tell family or friends so nobody can warn you. Always check with someone you trust.',
    sampleDescription:
      'They told me I must keep this secret and not tell my family or anyone else about this call.',
  },
  {
    id: 'family_danger',
    label: 'They say a family member is in danger.',
    guidance:
      'Hang up and call your family member directly on their real phone number—or call another relative to confirm.',
    sampleDescription:
      'Someone claims a family member is in danger, arrested, or in an accident and demands money right now.',
  },
  {
    id: 'job_investment',
    label: 'They are offering me a job or investment.',
    guidance:
      'Legitimate jobs and investments never require you to pay a "registration fee" or "task deposit" first.',
    sampleDescription:
      'They are offering easy high-paying online tasks, a job, or guaranteed investment returns if I pay a deposit first.',
  },
  {
    id: 'install_app',
    label: 'They are asking me to install an app.',
    guidance:
      'Do not install AnyDesk, TeamViewer, QuickSupport, or any APK file someone sends you on a call.',
    sampleDescription:
      'They are asking me to download and install an app from a link or app store while on the call.',
  },
  {
    id: 'share_screen',
    label: 'They are asking me to share my screen.',
    guidance:
      'Sharing your screen lets scammers see your bank apps, SMS OTPs, and passwords. Refuse and hang up.',
    sampleDescription:
      'They are asking me to share my phone screen or start a video screen-share.',
  },
  {
    id: 'something_else',
    label: 'Something else is happening.',
    guidance:
      'Whenever someone rushes, threatens, or asks for money or codes, pause and verify independently.',
    sampleDescription: '',
  },
];

const CHANNELS: { id: InputChannel; label: string; icon: typeof MessageSquare }[] = [
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
  { id: 'sms', label: 'SMS', icon: MessageSquare },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'transcript', label: 'Caller / Voice', icon: PhoneCall },
  { id: 'screenshot', label: 'Screenshot', icon: ImageIcon },
];

export function AnalysisWorkspace({
  health,
  initialMode = 'message',
  onAnalysisComplete,
  onEnterEscapeMode,
}: AnalysisWorkspaceProps) {
  const [mode, setMode] = useState<AnalyzeMode>(initialMode);
  const [channel, setChannel] = useState<InputChannel>(
    initialMode === 'caller' ? 'transcript' : 'whatsapp'
  );
  const [selectedSituationId, setSelectedSituationId] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | undefined>(undefined);
  const [imageName, setImageName] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMode(initialMode);
    if (initialMode === 'caller') {
      setChannel('transcript');
    }
  }, [initialMode]);

  const selectedSituation = LIVE_SITUATIONS.find((s) => s.id === selectedSituationId) || null;

  const handleSelectSituation = (option: LiveSituationOption) => {
    setError(null);
    setSelectedSituationId(option.id);
    setChannel('transcript');
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!health.geminiConfigured) {
      setError('Screenshot reading needs AI mode. Please paste the message text instead.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setError('Please upload a PNG, JPEG, or WEBP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
        setImageMimeType(file.type);
        setImageName(file.name);
        setChannel('screenshot');
      }
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImagePreview(null);
    setImageMimeType(undefined);
    setImageName(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const combinedText = [
      selectedSituation && selectedSituation.sampleDescription
        ? `Situation: ${selectedSituation.label} ${selectedSituation.sampleDescription}`
        : '',
      content.trim(),
    ]
      .filter(Boolean)
      .join('\n\n');

    if (!combinedText && !imagePreview) {
      setError(
        mode === 'caller'
          ? 'Please pick what is happening above or type what the person is saying.'
          : 'Please paste the message or upload a screenshot first.'
      );
      return;
    }

    if (imagePreview && !health.geminiConfigured) {
      setError('Screenshot reading needs AI mode. Please paste the message text instead.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeSubmission({
        channel,
        content: combinedText,
        imageBase64: imagePreview || undefined,
        imageMimeType,
      });
      onAnalysisComplete(
        result,
        content.trim() || selectedSituation?.label || imageName || 'Screenshot check'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete the check right now.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#202C43]">
            {mode === 'caller'
              ? 'Someone is calling or talking to you'
              : 'Check a message or screenshot'}
          </h1>
          <p className="text-sm sm:text-base text-[#697586]">
            {mode === 'caller'
              ? 'Pick what they are saying below, or type it in your own words.'
              : 'Paste the WhatsApp, SMS, email, or upload a screenshot.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onEnterEscapeMode}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-md border border-[#B42332]/30 bg-[#FCEBEC] px-4 py-2 text-sm font-semibold text-[#B42332] hover:bg-[#B42332] hover:text-[#FFFFFF] cursor-pointer"
        >
          <OctagonAlert className="h-4 w-4 stroke-[1.75]" />
          <span>Emergency Mode</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#E1E6ED] bg-[#EEF4FA] p-1">
        <button
          type="button"
          onClick={() => {
            setMode('message');
            if (channel === 'transcript') setChannel('whatsapp');
          }}
          className={`min-h-[44px] rounded-md px-3 py-2 text-sm font-semibold cursor-pointer ${
            mode === 'message'
              ? 'bg-[#FFFFFF] text-[#3157A4] border border-[#E1E6ED]'
              : 'text-[#697586] hover:text-[#202C43]'
          }`}
        >
          Message / Screenshot
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('caller');
            setChannel('transcript');
          }}
          className={`min-h-[44px] rounded-md px-3 py-2 text-sm font-semibold cursor-pointer ${
            mode === 'caller'
              ? 'bg-[#FFFFFF] text-[#3157A4] border border-[#E1E6ED]'
              : 'text-[#697586] hover:text-[#202C43]'
          }`}
        >
          Caller / Live Situation
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-[#E1E6ED] bg-[#FFFFFF] p-5 sm:p-7 space-y-6"
      >
        {/* Live Scam Situation Workflow */}
        {mode === 'caller' && (
          <div className="space-y-3">
            <label className="block text-sm font-bold text-[#202C43]">
              What is happening right now? (Tap one)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {LIVE_SITUATIONS.map((option) => {
                const selected = selectedSituationId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSelectSituation(option)}
                    className={`min-h-[48px] rounded-md border px-3.5 py-2.5 text-left text-sm font-semibold flex items-center justify-between gap-2 cursor-pointer ${
                      selected
                        ? 'border-[#3157A4] bg-[#E8EDFA] text-[#3157A4]'
                        : 'border-[#E1E6ED] bg-[#FAF9F6] text-[#202C43] hover:bg-[#EEF4FA]'
                    }`}
                  >
                    <span>{option.label}</span>
                    {selected && <CheckCircle2 className="h-4 w-4 text-[#3157A4] shrink-0 stroke-[1.75]" />}
                  </button>
                );
              })}
            </div>

            {selectedSituation && (
              <div className="rounded-md border border-[#E1E6ED] border-l-4 border-l-[#237A50] bg-[#E5F5EC] p-4 space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#237A50]">
                  Immediate safety guidance
                </p>
                <p className="text-sm sm:text-base text-[#202C43]">{selectedSituation.guidance}</p>
              </div>
            )}
          </div>
        )}

        {/* Channel Selector */}
        {mode === 'message' && (
          <div className="space-y-2">
            <label className="block text-sm font-bold text-[#202C43]">
              Where did you receive this?
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {CHANNELS.map((item) => {
                const Icon = item.icon;
                const selected = channel === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setChannel(item.id)}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold cursor-pointer ${
                      selected
                        ? 'border-[#3157A4] bg-[#E8EDFA] text-[#3157A4]'
                        : 'border-[#E1E6ED] bg-[#FAF9F6] text-[#697586] hover:text-[#202C43]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 stroke-[1.75]" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Text Input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="scam-content" className="text-sm font-bold text-[#202C43]">
              {mode === 'caller'
                ? 'Optional: Add what they said'
                : 'Paste the message or type what they said'}
            </label>
            <span className="text-xs text-[#697586]">{content.length} / 15,000</span>
          </div>
          <textarea
            id="scam-content"
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste the message here or tell us what the person is saying."
            className="w-full rounded-md border border-[#E1E6ED] bg-[#FAF9F6] p-3.5 text-base text-[#202C43] placeholder-[#697586]"
          />
        </div>

        {/* Screenshot Upload */}
        <div className="space-y-2">
          <label className="block text-sm font-bold text-[#202C43]">
            Optional: Upload a screenshot
          </label>

          <p className="text-xs sm:text-sm text-[#697586] rounded-md border border-[#E1E6ED] bg-[#EEF4FA] px-3 py-2">
            Hide passwords, OTPs, and private information before uploading screenshots.
          </p>

          {!health.geminiConfigured ? (
            <div className="rounded-md border border-[#E1E6ED] bg-[#FAF9F6] p-3.5 text-sm text-[#697586]">
              Screenshot reading needs AI mode (<code className="text-[#3157A4]">GEMINI_API_KEY</code>).
              You can paste the message text above to check it right away.
            </div>
          ) : !imagePreview ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full min-h-[84px] cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#E1E6ED] bg-[#FAF9F6] p-5 text-center hover:bg-[#EEF4FA]"
            >
              <Upload className="h-5 w-5 text-[#3157A4] mb-1.5 stroke-[1.75]" />
              <span className="text-sm font-semibold text-[#202C43]">
                Tap to upload a screenshot
              </span>
              <span className="text-xs text-[#697586] mt-0.5">PNG, JPEG, or WEBP (max 5 MB)</span>
            </button>
          ) : (
            <div className="rounded-md border border-[#E1E6ED] bg-[#FAF9F6] p-3 flex items-center gap-3.5">
              <img
                src={imagePreview}
                alt="Uploaded conversation screenshot"
                className="h-16 w-16 rounded object-cover border border-[#E1E6ED]"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#202C43] truncate">{imageName}</p>
                <p className="text-xs text-[#237A50]">Screenshot ready to check</p>
              </div>
              <button
                type="button"
                onClick={clearImage}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md border border-[#E1E6ED] bg-[#FFFFFF] text-[#B42332] hover:bg-[#FCEBEC] cursor-pointer"
                aria-label="Remove screenshot"
              >
                <X className="h-4 w-4 stroke-[1.75]" />
              </button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Error Display */}
        {error && (
          <div className="rounded-md border border-[#E1E6ED] border-l-4 border-l-[#B42332] bg-[#FCEBEC] p-3.5 flex items-start gap-2.5">
            <AlertCircle className="h-5 w-5 text-[#B42332] shrink-0 mt-0.5 stroke-[1.75]" />
            <p className="text-sm font-medium text-[#B42332]">{error}</p>
          </div>
        )}

        {/* Submit */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#E1E6ED]">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#697586]">
            <ShieldCheck className="h-4 w-4 text-[#237A50] shrink-0 stroke-[1.75]" />
            <span>
              {health.activeEngine === 'ai'
                ? 'Using Gemini AI with offline rule backup'
                : 'Using built-in offline safety rules'}
            </span>
          </div>

          <button
            type="submit"
            disabled={isAnalyzing}
            className="w-full sm:w-auto inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#3157A4] px-6 py-3 text-base font-semibold text-[#FFFFFF] hover:bg-[#274685] disabled:opacity-60 cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin stroke-[1.75]" />
                <span>Checking...</span>
              </>
            ) : (
              <>
                <Search className="h-5 w-5 stroke-[1.75]" />
                <span>Check Now</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
