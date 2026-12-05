import type {
  CounterManipulationScript,
  InputChannel,
  ManipulationTacticItem,
  PressureTimelineStage,
  RiskDimension,
  RiskLevel,
  ScamAnalysisResult,
} from '../src/types/analysis.ts';

type SignalCategory =
  | 'authority'
  | 'delivery'
  | 'bank_kyc'
  | 'credentials'
  | 'screen_share'
  | 'money'
  | 'urgency'
  | 'threats'
  | 'secrecy'
  | 'emotional_relative'
  | 'too_good'
  | 'suspicious_links';

interface SignalRule {
  category: SignalCategory;
  tacticLabel: string;
  patterns: RegExp[];
  weight: number;
  explanation: string;
  psychologicalEffect: string;
  victimRisk: string;
  safeResponse: string;
  timelineStage?: {
    stageKey: PressureTimelineStage['stageKey'];
    stageTitle: string;
    summary: string;
    psychologicalShift: string;
  };
}

const SIGNAL_RULES: SignalRule[] = [
  {
    category: 'authority',
    tacticLabel: 'Fake Authority Impersonation',
    patterns: [
      /\b(police|cbi|ed|enforcement directorate|customs|rbi|reserve bank|cyber\s*cell|cyber\s*crime|trai|court|judge|magistrate|digital\s*arrest|officer|inspector|fir|warrant|aadhaar\s*misuse|narcotics|money\s*laundering|thana|giraftar|adhikari|sarkar|kanoon)\b/i,
    ],
    weight: 28,
    explanation:
      'They may be pretending to be police, a government agency, or a regulator to frighten you into obeying.',
    psychologicalEffect: 'Makes you feel you must comply without questioning.',
    victimRisk: 'You may follow instructions from an impersonator pretending to be an official.',
    safeResponse:
      'Hang up or stop replying. Real police, CBI, and regulators do not arrest or question people over calls or chats.',
    timelineStage: {
      stageKey: 'initial_contact',
      stageTitle: 'Authority Claim',
      summary: 'The sender claims to be from police, government, or a regulator.',
      psychologicalShift: 'Creates immediate concern and pressure to obey.',
    },
  },
  {
    category: 'delivery',
    tacticLabel: 'Delivery or Customs Impersonation',
    patterns: [
      /\b(fedex|dhl|bluedart|india\s*post|courier|parcel\s*(?:held|seized|stuck)|customs\s*(?:duty|clearance|officer)|illegal\s*parcel)\b/i,
    ],
    weight: 22,
    explanation:
      'Claims a courier or customs parcel in your name has a problem or illegal items to pull you into a panic.',
    psychologicalEffect: 'Creates confusion and worry that you are being blamed for a parcel.',
    victimRisk: 'Often leads to fake "clearance fees" or transfers to fake police.',
    safeResponse:
      'Check tracking only on the official courier website. Do not pay fees or talk to "officers" transferred from a courier call.',
    timelineStage: {
      stageKey: 'initial_contact',
      stageTitle: 'Courier or Customs Claim',
      summary: 'Claims a parcel or customs issue requires your immediate attention.',
      psychologicalShift: 'Uses surprise and worry to keep you on the line.',
    },
  },
  {
    category: 'bank_kyc',
    tacticLabel: 'Fake Account Suspension Warning',
    patterns: [
      /\b(kyc|pan\s*update|pan\s*card|account\s*(?:will\s*be\s*)?(?:blocked|frozen|suspended|closed|deactivated)|card\s*blocked|reward\s*points|cashback\s*refund|khata\s*(?:band|block))\b/i,
    ],
    weight: 24,
    explanation:
      'Uses your bank account, PAN, or KYC status to make you worry you will lose access to your money.',
    psychologicalEffect: 'Creates anxiety about losing banking or UPI access.',
    victimRisk: 'You may click a fake link or share banking details to "fix" the problem.',
    safeResponse:
      'Open your official bank app directly or call the number printed on the back of your debit/credit card.',
    timelineStage: {
      stageKey: 'initial_contact',
      stageTitle: 'Bank or Account Warning',
      summary: 'Claims your bank account, card, or KYC will be blocked or suspended.',
      psychologicalShift: 'Grabs attention by threatening daily banking access.',
    },
  },
  {
    category: 'screen_share',
    tacticLabel: 'Screen Sharing / Remote Access Request',
    patterns: [
      /\b(screen\s*shar(?:e|ing)|share\s*(?:your\s*)?screen|anydesk|teamviewer|quicksupport|rustdesk|remote\s*access|apk\s*download|install\s*(?:this\s*)?app)\b/i,
    ],
    weight: 34,
    explanation:
      'Asks you to share your screen or install remote-access software that lets them see your phone and banking apps.',
    psychologicalEffect: 'Makes remote access sound like normal "technical support" or "verification".',
    victimRisk: 'Someone watching your screen can see your OTPs, PINs, and bank balances.',
    safeResponse:
      'Refuse to share your screen and do not install any app someone tells you to download on a call.',
    timelineStage: {
      stageKey: 'dangerous_request',
      stageTitle: 'Dangerous Request: Screen Sharing or App Install',
      summary: 'Asks you to share your screen or install a remote-access app.',
      psychologicalShift: 'Gives the caller direct visibility into your device and OTPs.',
    },
  },
  {
    category: 'credentials',
    tacticLabel: 'Request for OTP, PIN, or Password',
    patterns: [
      /\b(otp|pin|cvv|password|upi\s*pin|share\s*(?:the\s*)?code|send\s*(?:the\s*)?code|verification\s*code|code\s*batao|otp\s*bhejo)\b/i,
    ],
    weight: 34,
    explanation:
      'Asks for secret banking codes (OTP, PIN, CVV, or password) that only you should ever know.',
    psychologicalEffect: 'Frames a secret banking code as a harmless "verification" step.',
    victimRisk: 'Sharing an OTP or PIN lets someone take money directly from your account.',
    safeResponse: 'Never share an OTP, PIN, CVV, or password with anyone.',
    timelineStage: {
      stageKey: 'dangerous_request',
      stageTitle: 'Dangerous Request: Secret Codes',
      summary: 'Asks you to share an OTP, PIN, CVV, or password.',
      psychologicalShift: 'Pushes you to hand over the final lock on your account.',
    },
  },
  {
    category: 'money',
    tacticLabel: 'Financial Pressure / Payment Request',
    patterns: [
      /\b(transfer|deposit|pay\s*(?:now|rs|inr|₹)?|fee|fine|safe\s*account|escrow|verification\s*amount|security\s*deposit|activation\s*fee|registration\s*fee|gift\s*card|crypto|bitcoin|usdt|upi\s*id|paise\s*bhejo|rupaye|bhej\s*do)\b/i,
    ],
    weight: 30,
    explanation:
      'Asks you to send money, pay a fee, or move funds into a "safe" or "verification" account.',
    psychologicalEffect: 'Makes paying seem like the quickest way to solve a problem or unlock money.',
    victimRisk: 'Money sent via UPI, bank transfer, or gift cards is usually impossible to recover.',
    safeResponse:
      'Stop. Do not transfer any money or pay any fee. Legitimate officials and employers never ask for verification deposits.',
    timelineStage: {
      stageKey: 'dangerous_request',
      stageTitle: 'Dangerous Request: Money Transfer',
      summary: 'Asks you to send money, pay a fee, or deposit funds.',
      psychologicalShift: 'Turns pressure into an irreversible financial action.',
    },
  },
  {
    category: 'urgency',
    tacticLabel: 'Urgency & Artificial Deadlines',
    patterns: [
      /\b(immediately|urgent(?:ly)?|within\s*\d+\s*(?:hours?|hrs?|minutes?|mins?)|today|tonight|last\s*warning|your\s*account\s*will\s*be|final\s*notice|countdown|expires?\s*(?:soon|today)|explain\s*later|abhi|turant|jaldi|aaj\s*raat)\b/i,
    ],
    weight: 18,
    explanation:
      'Sets a tight deadline so you act fast without pausing to check with family or your bank.',
    psychologicalEffect: 'Rushes your thinking and stops you from verifying.',
    victimRisk: 'You may act in panic before noticing warning signs.',
    safeResponse:
      'Take a breath and slow down. Real banks and offices give proper notice and let you verify.',
    timelineStage: {
      stageKey: 'pressure_escalation',
      stageTitle: 'Urgency & Deadline',
      summary: 'Pushes a short deadline to force an immediate decision.',
      psychologicalShift: 'Creates time pressure so you skip checking with others.',
    },
  },
  {
    category: 'threats',
    tacticLabel: 'Fear & Intimidation',
    patterns: [
      /\b(arrest|jail|legal\s*action|case\s*filed|non-bailable|penalty|fine\s*of|family\s*will\s*be\s*informed|seized|jail\s*hogi|case\s*darj|giraftari)\b/i,
    ],
    weight: 26,
    explanation:
      'Uses threats of arrest, jail, heavy penalties, or public shame to frighten you into obeying.',
    psychologicalEffect: 'Triggers fear and panic, making it hard to think clearly.',
    victimRisk: 'Fear can push you to pay money or share personal documents.',
    safeResponse:
      'Do not let threats force a decision. End the call or chat and talk to someone you trust.',
    timelineStage: {
      stageKey: 'fear_induction',
      stageTitle: 'Fear & Threats',
      summary: 'Introduces threats of arrest, legal trouble, or heavy penalties.',
      psychologicalShift: 'Shifts your focus from verifying to avoiding punishment.',
    },
  },
  {
    category: 'secrecy',
    tacticLabel: 'Secrecy & Isolation',
    patterns: [
      /\b(don'?t\s*tell\s*anyone|do\s*not\s*tell\s*(?:anyone|family|friends)|stay\s*on\s*(?:the\s*)?call|remain\s*on\s*(?:this\s*)?call|don'?t\s*disconnect|do\s*not\s*disconnect|do\s*not\s*verify|don'?t\s*check|confidential|keep\s*(?:this\s*)?secret|video\s*call\s*must\s*stay\s*on|kisi\s*ko\s*mat\s*batana|call\s*mat\s*katna)\b/i,
    ],
    weight: 28,
    explanation:
      'Tells you not to hang up, not to verify, or not to speak to family or friends so nobody can warn you.',
    psychologicalEffect: 'Cuts you off from people who could help you spot the scam.',
    victimRisk: 'Making a big decision alone increases the chance of financial loss.',
    safeResponse:
      'Tell a family member or friend right away. Nobody legitimate forbids you from talking to family.',
    timelineStage: {
      stageKey: 'pressure_escalation',
      stageTitle: 'Secrecy & Isolation',
      summary: 'Tells you not to disconnect or not to tell family and friends.',
      psychologicalShift: 'Removes outside support so you feel trapped.',
    },
  },
  {
    category: 'emotional_relative',
    tacticLabel: 'Family Emergency Manipulation',
    patterns: [
      /\b(mom|mum|dad|papa|mummy)\b[^.!?\n]{0,25}\b(it'?s\s*me|this\s*is\s*me)\b|\b(new\s*number|temporary\s*number|lost\s*my\s*phone|dropped\s*my\s*phone|broken\s*phone|accident|hospital|icu|urgent\s*money|urgent\s*bill|bhai|behen|hospital\s*mein|family\s*member\s*is\s*in\s*danger)\b/i,
    ],
    weight: 26,
    explanation:
      'Claims a loved one is in an emergency or messaging from a new number and needs money right away.',
    psychologicalEffect: 'Uses love and worry for family to bypass normal checks.',
    victimRisk: 'You may send money before confirming it is really your relative.',
    safeResponse:
      'Call your relative on their old, saved phone number before sending any money.',
    timelineStage: {
      stageKey: 'fear_induction',
      stageTitle: 'Family Emergency Claim',
      summary: 'Claims a family member or friend needs urgent help.',
      psychologicalShift: 'Uses care and worry to rush a payment.',
    },
  },
  {
    category: 'too_good',
    tacticLabel: 'Job or Investment Promise',
    patterns: [
      /\b(task\s*job|work\s*from\s*home|like\s*videos|subscribe\s*and\s*earn|guaranteed\s*(?:returns?|profit)|100%\s*return|double\s*(?:your\s*)?money|prepaid\s*task|welcome\s*bonus|recruiter|hr\s*department|ghar\s*baithe|kamai|double\s*paisa|daily\s*income)\b/i,
    ],
    weight: 24,
    explanation:
      'Promises easy daily pay, a quick job, or guaranteed investment returns—often before asking for a fee or deposit.',
    psychologicalEffect: 'Builds excitement and false trust with easy promises.',
    victimRisk: 'After paying a small fee, scammers often demand larger deposits to "unlock" earnings.',
    safeResponse:
      'Real jobs pay you a salary, and no legitimate investment guarantees risk-free high returns.',
    timelineStage: {
      stageKey: 'trust_building',
      stageTitle: 'Job or Investment Bait',
      summary: 'Promises high daily earnings, bonuses, or guaranteed returns.',
      psychologicalShift: 'Builds excitement so you lower your guard.',
    },
  },
  {
    category: 'suspicious_links',
    tacticLabel: 'Suspicious Link or UPI Handle',
    patterns: [
      /https?:\/\/(?:bit\.ly|tinyurl\.com|t\.co|is\.gd|rb\.gy|shorturl\.at)\S*/i,
      /https?:\/\/[^\s/]+\.(?:xyz|top|click|tk|ml|ga|cf|gq|icu|buzz)\b\S*/i,
      /https?:\/\/[^\s]*(?:kyc|verify|hdfc|sbi|icici|axis|paytm|rbi|npci|parcel)[^\s]*/i,
      /\b[\w.-]+@(?:okaxis|okicici|oksbi|okhdfcbank|ybl|paytm|ibl|axl|upi)\b/i,
    ],
    weight: 18,
    explanation:
      'Includes a shortened link, unfamiliar domain, lookalike bank URL, or direct UPI payment handle.',
    psychologicalEffect: 'Makes an unverified link or payment ID look official and convenient.',
    victimRisk: 'Opening the link can steal login details; paying the UPI ID sends money to an unknown person.',
    safeResponse:
      'Do not click links in unexpected messages. Type official website addresses yourself.',
  },
];

function extractMatchingQuote(text: string, patterns: RegExp[]): string {
  const sentences = text
    .split(/(?<=[.!?\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const sentence of sentences) {
    if (patterns.some((re) => re.test(sentence))) {
      return sentence.length > 180 ? `${sentence.slice(0, 177)}...` : sentence;
    }
  }

  for (const re of patterns) {
    const match = text.match(re);
    if (match && match.index !== undefined) {
      const start = Math.max(0, match.index - 40);
      const end = Math.min(text.length, match.index + match[0].length + 60);
      return text.slice(start, end).trim();
    }
  }

  return text.slice(0, 120).trim();
}

function makeDimension(label: string, score: number, summary: string): RiskDimension {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const level: RiskDimension['level'] =
    clamped >= 75 ? 'critical' : clamped >= 50 ? 'high' : clamped >= 25 ? 'moderate' : 'low';
  return { label, score: clamped, level, summary };
}

export function analyzeWithRuleEngine(
  content: string,
  channel: InputChannel,
  id: string
): ScamAnalysisResult {
  const trimmed = content.trim();
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  const matchedRules: Array<{ rule: SignalRule; quote: string }> = [];

  for (const rule of SIGNAL_RULES) {
    if (rule.patterns.some((re) => re.test(trimmed))) {
      matchedRules.push({
        rule,
        quote: extractMatchingQuote(trimmed, rule.patterns),
      });
    }
  }

  const has = (cat: SignalCategory) => matchedRules.some((m) => m.rule.category === cat);
  const totalWeight = matchedRules.reduce((sum, m) => sum + m.rule.weight, 0);

  const isInsufficient = wordCount < 4 && matchedRules.length === 0;
  const hasDangerousRequest = has('credentials') || has('screen_share') || has('money');
  const hasHighFearOrAuthority =
    has('authority') || has('threats') || has('secrecy') || has('delivery');

  let riskLevel: RiskLevel = 'LOW CONCERN';
  if (isInsufficient) {
    riskLevel = 'INCONCLUSIVE';
  } else if (
    (has('authority') && has('secrecy') && (has('threats') || has('money'))) ||
    (has('bank_kyc') && (has('credentials') || has('screen_share'))) ||
    (has('screen_share') && (has('bank_kyc') || has('authority') || has('money'))) ||
    (totalWeight >= 75 && hasDangerousRequest)
  ) {
    riskLevel = 'CRITICAL ACTION RISK';
  } else if (
    totalWeight >= 48 ||
    has('screen_share') ||
    (has('too_good') && has('money')) ||
    (has('emotional_relative') && (has('money') || has('urgency'))) ||
    (hasDangerousRequest && (has('urgency') || hasHighFearOrAuthority))
  ) {
    riskLevel = 'HIGH RISK';
  } else if (totalWeight >= 20 || matchedRules.length >= 2 || hasDangerousRequest) {
    riskLevel = 'SUSPICIOUS';
  } else {
    riskLevel = 'LOW CONCERN';
  }

  const isLowOrInconclusive = riskLevel === 'LOW CONCERN' || riskLevel === 'INCONCLUSIVE';

  // Risk dimensions
  const manipulationScore = Math.min(98, totalWeight + (matchedRules.length >= 3 ? 10 : 0));
  const impersonationScore = has('authority')
    ? 90
    : has('bank_kyc') || has('delivery')
      ? 80
      : has('emotional_relative')
        ? 70
        : has('too_good')
          ? 55
          : 10;
  const urgencyScore =
    (has('urgency') ? 55 : 0) + (has('threats') ? 30 : 0) + (has('secrecy') ? 15 : 0);
  const financialScore =
    (has('money') ? 65 : 0) +
    (has('credentials') || has('screen_share') ? 30 : 0) +
    (has('too_good') ? 25 : 0) +
    (has('bank_kyc') ? 15 : 0);
  const dataScore =
    (has('credentials') || has('screen_share') ? 80 : 0) +
    (has('bank_kyc') ? 25 : 0) +
    (has('authority') ? 20 : 0);
  const irreversibleScore =
    (has('money') && (has('urgency') || has('secrecy')) ? 85 : 0) ||
    (has('credentials') || has('screen_share') ? 85 : 0) ||
    (has('money') ? 70 : 0) ||
    (has('suspicious_links') ? 45 : 10);

  // Context-aware headline, summary, and 5-question intervention engine
  let headline = 'No strong scam signals found';
  let summary =
    'No strong scam signals found. That does not prove it is safe. Never share OTP/PIN and verify through official numbers.';
  let attackerGoalBelief = 'No strong manipulation claim detected in this text.';
  let exploitedEmotion = 'No clear emotional pressure detected';
  let dangerousRequestedAction = 'No specific dangerous action requested in the text.';
  let potentialConsequence =
    'Even when no scam phrase matches, sharing OTPs or sending money to strangers carries risk.';
  let immediateInterruptAction =
    'Pause before acting. If you are unsure, verify using an official number or ask someone you trust.';
  let steps = [
    {
      stepNumber: 1,
      title: 'Pause',
      instruction: 'Take a moment before replying or clicking anything.',
    },
    {
      stepNumber: 2,
      title: 'Keep codes private',
      instruction: 'Never share an OTP, PIN, password, or screen access.',
    },
    {
      stepNumber: 3,
      title: 'Verify independently',
      instruction: 'If the message asks for money or account action, check through an official app or number.',
    },
  ];

  if (riskLevel === 'INCONCLUSIVE') {
    headline = 'Not enough information to tell yet';
    summary =
      'The message is too short to see what the person wants. Please paste the full message or tell us what they are asking you to do.';
    attackerGoalBelief = 'Not enough text to see what they want you to believe.';
    exploitedEmotion = 'Unclear from the short text provided.';
    dangerousRequestedAction = 'No clear request visible yet.';
    potentialConsequence = 'Wait until you know what is being asked before taking any action.';
    immediateInterruptAction = 'Do not reply or click anything until you verify who sent it.';
  } else if (has('authority') && (has('threats') || has('secrecy') || has('money'))) {
    headline = 'Someone may be pretending to be an official to frighten you';
    summary =
      'This message uses fake authority, fear, or secrecy to pressure you into obeying without checking with family or real authorities.';
    attackerGoalBelief =
      'They want you to believe you are in serious legal trouble and must obey them.';
    exploitedEmotion = 'Fear of arrest, legal trouble, or public shame';
    dangerousRequestedAction = has('money')
      ? 'Transferring money or paying a "verification" amount without checking'
      : 'Staying on the call in secret and following unverified instructions';
    potentialConsequence =
      'You could lose money or share sensitive details by acting under fear and isolation.';
    immediateInterruptAction =
      'Hang up or stop replying right now. Real police and courts never demand money or "digital arrest" over calls.';
    steps = [
      {
        stepNumber: 1,
        title: 'End the call or chat',
        instruction: 'Hang up immediately. Real officials never forbid you from hanging up.',
      },
      {
        stepNumber: 2,
        title: 'Refuse any payment',
        instruction: 'Do not transfer money to any "safe" or "escrow" account.',
      },
      {
        stepNumber: 3,
        title: 'Break the secrecy',
        instruction: 'Tell a family member or trusted friend what happened.',
      },
      {
        stepNumber: 4,
        title: 'Verify officially',
        instruction: 'For cyber threats in India, dial 1930 or visit cybercrime.gov.in.',
      },
    ];
  } else if (has('screen_share')) {
    headline = 'Someone is asking for access to your screen or device';
    summary =
      'Asking you to share your screen or install a remote-access app lets a stranger watch your phone and steal banking codes.';
    attackerGoalBelief =
      'They want you to believe screen sharing is needed to fix an issue or verify your account.';
    exploitedEmotion = 'Confusion and urgency to resolve a supposed problem';
    dangerousRequestedAction =
      'Sharing your screen or installing a remote-access app (such as AnyDesk or TeamViewer)';
    potentialConsequence =
      'They can see your OTPs, passwords, and bank apps—and take money from your account.';
    immediateInterruptAction =
      'Stop immediately. Do not share your screen and do not install any app they ask for.';
    steps = [
      {
        stepNumber: 1,
        title: 'Refuse screen sharing',
        instruction: 'End the call or video share right away.',
      },
      {
        stepNumber: 2,
        title: 'Do not install apps',
        instruction: 'Uninstall any remote-access app if you already downloaded it.',
      },
      {
        stepNumber: 3,
        title: 'Check with your bank',
        instruction: 'Call the official number on the back of your bank card if you need help.',
      },
    ];
  } else if (has('bank_kyc') || has('credentials')) {
    headline = 'Warning: Possible bank impersonation or OTP theft';
    summary =
      'They are using an account warning or asking for a secret code (OTP, PIN, or password) to rush you into handing over bank access.';
    attackerGoalBelief =
      'They want you to believe your bank account will be blocked unless you share a code or click a link.';
    exploitedEmotion = 'Worry about losing access to your bank account or money';
    dangerousRequestedAction = has('credentials')
      ? 'Sharing your OTP, PIN, CVV, or banking password'
      : 'Clicking an unverified link or entering bank details';
    potentialConsequence =
      'Anyone with your OTP or PIN can withdraw money or take over your account.';
    immediateInterruptAction =
      'Do not share any OTP, PIN, or password. Open your official bank app directly to check.';
    steps = [
      {
        stepNumber: 1,
        title: 'Keep your code secret',
        instruction: 'Never read out or forward an OTP, PIN, or password to anyone.',
      },
      {
        stepNumber: 2,
        title: 'Ignore links in messages',
        instruction: 'Do not tap links in SMS or WhatsApp messages about KYC or blocked cards.',
      },
      {
        stepNumber: 3,
        title: 'Call your bank directly',
        instruction: 'Use only the official customer care number printed on the back of your card.',
      },
    ];
  } else if (has('emotional_relative')) {
    headline = 'Possible family emergency scam — verify before sending money';
    summary =
      'Someone is claiming a family member or friend is in urgent trouble and needs money right away.';
    attackerGoalBelief =
      'They want you to believe a loved one is in danger and needs money immediately.';
    exploitedEmotion = 'Love, fear, and worry for a family member';
    dangerousRequestedAction = 'Sending money urgently without confirming who is actually asking';
    potentialConsequence =
      'You could send money to a stranger pretending to be your relative.';
    immediateInterruptAction =
      'Pause and call your family member directly on their real, saved phone number.';
    steps = [
      {
        stepNumber: 1,
        title: 'Call their real number',
        instruction: 'Hang up and dial the saved number you already have for your family member.',
      },
      {
        stepNumber: 2,
        title: 'Ask another relative',
        instruction: 'If they do not answer, call another close family member to check.',
      },
      {
        stepNumber: 3,
        title: 'Hold all payments',
        instruction: 'Do not send money until you hear and confirm with them directly.',
      },
    ];
  } else if (has('too_good')) {
    headline = 'Possible fake job or investment offer';
    summary =
      'This message promises easy income or guaranteed returns, which scammers often use before asking for upfront fees or deposits.';
    attackerGoalBelief =
      'They want you to believe you can earn easy money or guaranteed profits if you act now.';
    exploitedEmotion = 'Hope for easy income and fear of missing out';
    dangerousRequestedAction = has('money')
      ? 'Paying an upfront registration fee, task deposit, or investment transfer'
      : 'Signing up or paying fees for an unverified job or investment';
    potentialConsequence =
      'Once you pay a small fee, scammers often ask for larger deposits and never return your money.';
    immediateInterruptAction =
      'Do not pay any registration fee, task deposit, or upfront transfer.';
    steps = [
      {
        stepNumber: 1,
        title: 'Never pay to get a job',
        instruction: 'Real employers pay you—they do not ask you to deposit money first.',
      },
      {
        stepNumber: 2,
        title: 'Beware guaranteed returns',
        instruction: 'No genuine investment can promise guaranteed, risk-free profits.',
      },
      {
        stepNumber: 3,
        title: 'Ask someone you trust',
        instruction: 'Show the offer to a friend or family member before sending any money.',
      },
    ];
  } else if (has('money')) {
    headline = 'Unverified payment or transfer request detected';
    summary =
      'The message is asking you to send money or pay a fee. Verify who is asking before transferring anything.';
    attackerGoalBelief = 'They want you to believe you must pay right now.';
    exploitedEmotion = has('urgency') ? 'Urgency and pressure to pay quickly' : 'Financial pressure';
    dangerousRequestedAction = 'Transferring money or paying a fee without independent verification';
    potentialConsequence = 'Money sent via UPI or bank transfer is usually impossible to recover.';
    immediateInterruptAction = 'Stop the payment. Do not transfer money under pressure.';
  } else if (has('urgency') && !hasDangerousRequest) {
    headline = 'Urgent wording detected — pause and check';
    summary =
      'This message uses urgent wording, though no direct money or OTP request was found. Remember that real messages can also sound urgent—check independently before acting.';
    attackerGoalBelief = 'Trying to make you act quickly.';
    exploitedEmotion = 'Time pressure';
    dangerousRequestedAction = 'Acting quickly without checking who sent the message';
    potentialConsequence = 'Rushing can lead to mistakes if the message turns out to be fake.';
    immediateInterruptAction = 'Take your time and verify through an official app or contact.';
  }

  const distinctionNote =
    riskLevel === 'INCONCLUSIVE'
      ? 'Not enough text was provided to confirm or rule out a scam.'
      : has('urgency') && !hasDangerousRequest
        ? 'Legitimate messages can contain urgency too. Look for whether they ask for money, OTPs, or secrecy.'
        : riskLevel === 'LOW CONCERN'
          ? 'No strong scam signals found, though legitimate-looking messages can still be risky if someone later asks for money or codes.'
          : 'Always verify independently using an official phone number or website before sending money or sharing codes.';

  const manipulationFingerprint: ManipulationTacticItem[] = matchedRules.map(({ rule, quote }) => ({
    tactic: rule.tacticLabel,
    suspiciousPhrase: quote,
    explanation: rule.explanation,
    psychologicalEffect: rule.psychologicalEffect,
    victimRisk: rule.victimRisk,
    safeResponse: rule.safeResponse,
  }));

  // Pressure Timeline: only observed stages supported by evidence + 1 intervention point if signals exist
  const seenStages = new Set<string>();
  const pressureTimeline: PressureTimelineStage[] = [];
  for (const { rule, quote } of matchedRules) {
    if (!rule.timelineStage) continue;
    if (seenStages.has(rule.timelineStage.stageTitle)) continue;
    seenStages.add(rule.timelineStage.stageTitle);
    pressureTimeline.push({
      stageKey: rule.timelineStage.stageKey,
      stageTitle: rule.timelineStage.stageTitle,
      evidenceType: 'observed',
      summary: rule.timelineStage.summary,
      evidenceQuote: quote,
      psychologicalShift: rule.timelineStage.psychologicalShift,
    });
  }

  if (pressureTimeline.length > 0) {
    pressureTimeline.push({
      stageKey: 'intervention_point',
      stageTitle: 'TRUSTBREAK Intervention',
      evidenceType: 'inferred',
      summary: immediateInterruptAction,
      evidenceQuote: null,
      psychologicalShift: 'Pausing and checking with someone you trust breaks the pressure.',
    });
  }

  // Context-aware non-confrontational counter-manipulation scripts
  const scripts: CounterManipulationScript[] = [];
  if (has('authority') || has('threats') || has('secrecy')) {
    scripts.push({
      label: 'Ending a Pressured Call',
      context: 'Use if someone claims to be police, CBI, or an official and tells you not to hang up.',
      script: 'I am ending this conversation until I can verify the claim through an official number.',
    });
  }
  if (has('bank_kyc') || has('credentials') || has('screen_share')) {
    scripts.push({
      label: 'Refusing OTP or Screen Sharing',
      context: 'Use if asked for an OTP, PIN, password, or screen sharing.',
      script: 'I do not share OTPs, passwords, or my screen with anyone. I will contact my bank directly.',
    });
  }
  if (has('money') || has('too_good') || has('emotional_relative')) {
    scripts.push({
      label: 'Refusing Urgent Payment',
      context: 'Use if asked to pay a fee, deposit, or urgent transfer.',
      script: 'I will not make a payment during this call. I will independently verify the information first.',
    });
  }
  if (scripts.length === 0) {
    scripts.push({
      label: 'Safe Verification Script',
      context: 'Use anytime you feel unsure about a message or call.',
      script: 'I will contact the organization using its official contact details before doing anything.',
    });
  }

  return {
    id,
    analyzedAt: new Date().toISOString(),
    channel,
    engine: 'rules',
    analysisSource: 'rule-engine',
    isFictionalDemo: false,
    overallAssessment: {
      riskLevel,
      headline,
      summary,
      confidenceNote:
        riskLevel === 'INCONCLUSIVE'
          ? 'Not enough text was provided for a reliable check. Paste the full message for a clearer result.'
          : 'Checked by the on-device rule engine against known scam-hook patterns. Automated rules can miss new wording and do not prove a message is 100% safe.',
      isInconclusive: riskLevel === 'INCONCLUSIVE',
      distinctionNote,
    },
    riskDimensions: {
      manipulationIntensity: makeDimension(
        'Manipulation Intensity',
        manipulationScore,
        matchedRules.length > 0
          ? `${matchedRules.length} pressure or hook pattern(s) matched.`
          : 'No strong manipulation phrases matched.'
      ),
      impersonationIndicators: makeDimension(
        'Impersonation Risk',
        impersonationScore,
        has('authority') || has('bank_kyc') || has('delivery')
          ? 'Claims official, bank, or company status.'
          : 'No clear impersonation phrases matched.'
      ),
      urgencyAndCoercion: makeDimension(
        'Urgency & Coercion',
        urgencyScore,
        has('urgency') || has('threats')
          ? 'Uses deadlines, warnings, or threats to rush your decision.'
          : 'No strong deadline or threat phrases matched.'
      ),
      financialRisk: makeDimension(
        'Financial Risk',
        financialScore,
        has('money') || has('too_good')
          ? 'Pushes toward a payment, deposit, or transfer.'
          : 'No direct money transfer request matched.'
      ),
      personalDataExposure: makeDimension(
        'Data Exposure Risk',
        dataScore,
        has('credentials') || has('screen_share')
          ? 'Asks for OTP, PIN, password, or screen sharing.'
          : 'No direct OTP or password request matched.'
      ),
      irreversibleActionRisk: makeDimension(
        'Irreversible Action Risk',
        irreversibleScore,
        hasDangerousRequest
          ? 'Acting now could cause immediate loss that cannot be reversed.'
          : 'No immediate irreversible action phrase matched.'
      ),
    },
    manipulationChain: {
      scammerTactic: matchedRules[0]?.rule.tacticLabel || 'No strong hook tactic detected',
      psychologicalPressure: exploitedEmotion,
      victimRisk: isLowOrInconclusive
        ? 'Low immediate signal, stay cautious'
        : 'Acting alone without checking',
      dangerousRequest: dangerousRequestedAction,
      aiIntervention: immediateInterruptAction,
      safeDecision: 'Hang up or ignore, then check via an official number',
    },
    manipulationFingerprint,
    pressureTimeline,
    interventionEngine: {
      attackerGoalBelief,
      exploitedEmotion,
      dangerousRequestedAction,
      potentialConsequence,
      immediateInterruptAction,
      steps,
    },
    counterManipulation: {
      scripts,
      verificationGuidance: [
        'Call the official customer care number printed on the back of your bank card.',
        'For police, CBI, or cyber threats in India, dial 1930 or visit cybercrime.gov.in directly.',
      ],
      actionableRecommendations: [
        'Do not click links or call phone numbers written inside a suspicious message.',
        'If you already shared an OTP or sent money, call your bank immediately and dial 1930.',
      ],
    },
    escapePlan: {
      openingCalmMessage: "Pause. You don't have to act right now.",
      immediateStopWarning: immediateInterruptAction,
      endingInteractionGuide: [
        'Hang up the call or stop replying to the chat right now.',
        'Do not ask the caller for permission to hang up.',
        'Put your phone down for two minutes and take a slow breath.',
      ],
      independentVerificationSteps: [
        'Call your bank using the official number printed on the back of your debit or credit card.',
        'If someone threatened arrest or police action, call 1930 or speak to your local police station.',
      ],
      trustedPersonMessageTemplate:
        'Hi, I just received an urgent message or call asking me to act quickly. Can you please check this with me before I do anything?',
    },
  };
}
