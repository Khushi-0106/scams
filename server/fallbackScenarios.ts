import type { InputChannel, ScamAnalysisResult } from '../src/types/analysis.ts';
import { analyzeWithRuleEngine } from './ruleEngine.ts';

export interface DemoScenario {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  channel: InputChannel;
  sampleContent: string;
  analysis: Omit<ScamAnalysisResult, 'id' | 'analyzedAt'>;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'digital-arrest',
    title: 'Digital Arrest & CBI Impersonation',
    subtitle: 'Fictional voice/video call transcript targeting an ordinary citizen with fake legal threats',
    badge: 'CRITICAL HOOK PATTERN',
    channel: 'transcript',
    sampleContent: `[00:00] Caller: "This is Inspector Rajesh Verma from CBI Cyber Crime Division, Mumbai. Your Aadhaar number is linked to an illegal parcel containing narcotics and money laundering."
[00:24] Caller: "A non-bailable warrant has been issued in your name. You are now under Digital Arrest. Do not disconnect this video call or step away from the camera."
[00:48] Caller: "Do not inform your family, friends, or local police — this is a confidential national security investigation. Speaking to anyone will lead to immediate arrest."
[01:15] Caller: "To clear your name and verify your bank funds are legitimate, you must transfer Rs. 1,45,000 to our RBI Escrow Verification Account within 20 minutes. Once verified, it will be refunded."`,
    analysis: {
      channel: 'transcript',
      engine: 'rules',
      analysisSource: 'fictional-demo-fallback',
      isFictionalDemo: true,
      demoDisclaimer:
        'FICTIONAL DEMONSTRATION: This is a simulated digital-arrest scam scenario created for safety training and product demonstration.',
      overallAssessment: {
        riskLevel: 'CRITICAL ACTION RISK',
        headline: 'Coercive "Digital Arrest" & Fake Authority Manipulation Detected',
        summary:
          'The caller combines fabricated law-enforcement authority, severe legal intimidation, forced secrecy, and a 20-minute deadline to push the victim into transferring Rs. 1,45,000 before they can think or consult anyone.',
        confidenceNote:
          'Strong manipulation indicators observed directly in the transcript. Note: This is a fictional demonstration scenario; in real-world cases, TrustBreak AI highlights risk patterns rather than claiming 100% certainty.',
        isInconclusive: false,
        distinctionNote:
          'Real Indian law enforcement agencies (CBI, Police, ED) do not conduct "digital arrests" over video calls or demand money transfers to "verify" innocence.',
      },
      riskDimensions: {
        manipulationIntensity: {
          label: 'Manipulation Intensity',
          score: 96,
          level: 'critical',
          summary: 'Layered authority, fear, isolation, and time pressure applied in rapid succession.',
        },
        impersonationIndicators: {
          label: 'Impersonation Indicators',
          score: 94,
          level: 'critical',
          summary: 'Claims to be "CBI Cyber Crime Division" and references an "RBI Escrow Verification Account".',
        },
        urgencyAndCoercion: {
          label: 'Urgency & Coercion',
          score: 95,
          level: 'critical',
          summary: 'Threatens immediate arrest and imposes a strict 20-minute transfer deadline.',
        },
        financialRisk: {
          label: 'Financial Risk',
          score: 98,
          level: 'critical',
          summary: 'Direct demand for an irreversible Rs. 1,45,000 bank transfer.',
        },
        personalDataExposure: {
          label: 'Personal Data Exposure',
          score: 72,
          level: 'high',
          summary: 'References Aadhaar and banking details to pressure compliance.',
        },
        irreversibleActionRisk: {
          label: 'Irreversible Action Risk',
          score: 97,
          level: 'critical',
          summary: 'Pushing for an immediate money transfer while forbidding any outside verification.',
        },
      },
      manipulationChain: {
        scammerTactic: 'Fake CBI Authority + "Digital Arrest" Threat',
        psychologicalPressure: 'Acute Panic, Fear of Arrest & Forced Isolation',
        victimRisk: 'Loss of judgment & inability to fact-check with family',
        dangerousRequest: 'Transfer Rs. 1,45,000 to a fake "RBI Escrow" account in 20 mins',
        aiIntervention: 'Expose fake "Digital Arrest" tactic & break isolation immediately',
        safeDecision: 'Hang up, transfer nothing, call 1930 or a trusted family member',
      },
      manipulationFingerprint: [
        {
          tactic: 'Authority Impersonation',
          suspiciousPhrase: '"This is Inspector Rajesh Verma from CBI Cyber Crime Division, Mumbai."',
          explanation:
            'Invokes a high-trust, high-fear law enforcement agency to make the recipient obey without questioning.',
          psychologicalEffect: 'Triggers automatic deference and fear of disobeying officials.',
          victimRisk: 'Victim accepts false accusations as genuine legal proceedings.',
          safeResponse: 'Hang up and independently contact local police or dial 1930 (Cyber Crime Helpline).',
        },
        {
          tactic: 'Fear Induction + Fake Legal Framing',
          suspiciousPhrase: '"A non-bailable warrant has been issued... You are now under Digital Arrest. Do not disconnect this video call"',
          explanation:
            'Uses alarming legal jargon ("non-bailable warrant") and the fabricated concept of "Digital Arrest" to induce panic.',
          psychologicalEffect: 'Triggers fight-or-flight panic, impairing rational verification.',
          victimRisk: 'Victim stays trapped on the call out of fear of physical arrest.',
          safeResponse: 'Know that "Digital Arrest" does not exist under Indian law. Disconnect the call.',
        },
        {
          tactic: 'Isolation & Secrecy Demand',
          suspiciousPhrase: '"Do not inform your family, friends, or local police — this is a confidential national security investigation."',
          explanation:
            'Deliberately cuts off the victim’s support network so no one can point out that the call is a scam.',
          psychologicalEffect: 'Creates paranoia and prevents reality-checking with trusted people.',
          victimRisk: 'Victim makes high-stakes financial decisions completely alone.',
          safeResponse: 'Immediately tell a family member or trusted friend what is happening.',
        },
        {
          tactic: 'Urgent Financial Pressure',
          suspiciousPhrase: '"you must transfer Rs. 1,45,000 to our RBI Escrow Verification Account within 20 minutes."',
          explanation:
            'Combines a fake promise of refund with an artificial 20-minute countdown to force an irreversible transfer.',
          psychologicalEffect: 'Creates tunnel vision where paying seems like the only escape.',
          victimRisk: 'Immediate, irreversible loss of Rs. 1,45,000.',
          safeResponse: 'Never transfer money to "verify" innocence. End the call immediately.',
        },
      ],
      pressureTimeline: [
        {
          stageKey: 'initial_contact',
          stageTitle: '1. Initial Contact & Authority Claim',
          evidenceType: 'observed',
          summary: 'Caller claims to be a CBI Cyber Crime Inspector and links the victim’s Aadhaar to narcotics.',
          evidenceQuote: '"This is Inspector Rajesh Verma from CBI Cyber Crime Division... Your Aadhaar number is linked to an illegal parcel"',
          psychologicalShift: 'Shock and sudden compliance toward perceived authority.',
        },
        {
          stageKey: 'fear_induction',
          stageTitle: '2. Fear Induction ("Digital Arrest")',
          evidenceType: 'observed',
          summary: 'Introduces a non-bailable warrant and orders the victim not to disconnect the video call.',
          evidenceQuote: '"You are now under Digital Arrest. Do not disconnect this video call"',
          psychologicalShift: 'Escalates shock into acute panic and captivity mindset.',
        },
        {
          stageKey: 'pressure_escalation',
          stageTitle: '3. Isolation & Secrecy Escalation',
          evidenceType: 'observed',
          summary: 'Forbids contacting family, friends, or local police under threat of immediate arrest.',
          evidenceQuote: '"Do not inform your family, friends, or local police... Speaking to anyone will lead to immediate arrest."',
          psychologicalShift: 'Cuts off external reality-checks; victim feels alone and cornered.',
        },
        {
          stageKey: 'dangerous_request',
          stageTitle: '4. Dangerous Financial Request',
          evidenceType: 'observed',
          summary: 'Demands Rs. 1,45,000 within 20 minutes under the false pretext of an RBI verification refund.',
          evidenceQuote: '"transfer Rs. 1,45,000 to our RBI Escrow Verification Account within 20 minutes."',
          psychologicalShift: 'Offers a false "escape hatch" (paying money) to relieve the manufactured panic.',
        },
        {
          stageKey: 'intervention_point',
          stageTitle: '5. TrustBreak Intervention Point',
          evidenceType: 'inferred',
          summary: 'The exact moment before opening a banking app or initiating any transfer.',
          evidenceQuote: null,
          psychologicalShift: 'Breaking the call and speaking to a trusted person dissolves the urgency illusion.',
        },
      ],
      interventionEngine: {
        attackerGoalBelief:
          'Wants you to believe you are under legal "Digital Arrest" and that paying Rs. 1,45,000 is the only way to avoid immediate jail.',
        exploitedEmotion: 'Acute fear of arrest, shame, and isolation from family.',
        dangerousRequestedAction:
          'Transferring Rs. 1,45,000 to an unverified bank account within 20 minutes.',
        potentialConsequence:
          'Immediate and likely irreversible loss of Rs. 1,45,000; scammers may then demand even more money.',
        immediateInterruptAction:
          'Disconnect the video/voice call right now and do not open any banking or UPI app.',
        steps: [
          {
            stepNumber: 1,
            title: 'Pause & Breathe',
            instruction: 'You are NOT under arrest. Real police or CBI never arrest anyone over a video call.',
          },
          {
            stepNumber: 2,
            title: 'End the Call Immediately',
            instruction: 'Hang up the call or close the video app right now. Do not ask the caller for permission.',
          },
          {
            stepNumber: 3,
            title: 'Transfer Nothing',
            instruction: 'Do not send money, share OTPs, or show bank balances to anyone on a call.',
          },
          {
            stepNumber: 4,
            title: 'Call a Trusted Person',
            instruction: 'Speak to a family member, friend, or neighbor right now and tell them what happened.',
          },
          {
            stepNumber: 5,
            title: 'Verify Independently',
            instruction: 'If worried, dial 1930 (India National Cyber Crime Helpline) or visit your local police station.',
          },
        ],
      },
      counterManipulation: {
        scripts: [
          {
            label: 'Firm Call Termination',
            context: 'Say this before hanging up if you feel pressured',
            script:
              'I am ending this call now. I will verify any legal notice directly at my local police station.',
          },
          {
            label: 'Refusing Secrecy & Payment',
            context: 'If they tell you not to talk to family or demand money',
            script:
              'I do not transfer money or share personal details on calls. I am speaking with my family and verifying independently.',
          },
        ],
        verificationGuidance: [
          'Indian law enforcement never conducts "digital arrests" or asks for money to clear your name.',
          'Dial 1930 or visit cybercrime.gov.in directly if you want to report or verify a cyber threat.',
        ],
        actionableRecommendations: [
          'Block the caller’s number after disconnecting.',
          'Save screenshots of the caller ID and messages for reporting to 1930.',
        ],
      },
      escapePlan: {
        openingCalmMessage: 'Pause. You are safe. "Digital Arrest" is a fake scam tactic.',
        immediateStopWarning:
          'Do NOT transfer Rs. 1,45,000 or any amount. Do NOT stay on the video call.',
        endingInteractionGuide: [
          'Press the red End Call button immediately.',
          'Put your phone down for 2 minutes and take a deep breath.',
          'Ignore any callback threats — scammers rely on keeping you on the line.',
        ],
        independentVerificationSteps: [
          'Call a trusted family member or friend first.',
          'If needed, call 1930 (National Cyber Crime Helpline) from your phone directly.',
        ],
        trustedPersonMessageTemplate:
          'Hi, someone just called me claiming to be from CBI/Police saying I am under "digital arrest" and demanding money. I hung up, can you please call me or come over so we can check this together?',
      },
    },
  },
  {
    id: 'bank-kyc',
    title: 'Fake Bank KYC Freeze & OTP Hook',
    subtitle: 'Fictional SMS + WhatsApp follow-up threatening immediate account suspension',
    badge: 'URGENT CREDENTIAL HOOK',
    channel: 'sms',
    sampleContent: `Dear Customer, Your HDFC Bank account & UPI will be BLOCKED tonight at 9:00 PM due to pending PAN/KYC update.
Update immediately to avoid Rs. 5,000 penalty: http://hdfc-kyc-verify-portal.example/login
Or reply with your registered mobile number and 6-digit OTP sent to your phone for instant verification. - HDFC Alert Team`,
    analysis: {
      channel: 'sms',
      engine: 'rules',
      analysisSource: 'fictional-demo-fallback',
      isFictionalDemo: true,
      demoDisclaimer:
        'FICTIONAL DEMONSTRATION: This is a simulated bank KYC phishing scenario created for safety training and product demonstration.',
      overallAssessment: {
        riskLevel: 'CRITICAL ACTION RISK',
        headline: 'Fake Bank KYC Deadline & Credential/OTP Harvesting Attempt',
        summary:
          'The message impersonates a bank alert, manufactures an artificial 9:00 PM account-block deadline with a Rs. 5,000 penalty threat, and pushes the recipient to open a lookalike link or reply with a 6-digit OTP.',
        confidenceNote:
          'Clear phishing and psychological urgency indicators observed in the fictional SMS. Always verify banking alerts directly inside your official bank app.',
        isInconclusive: false,
        distinctionNote:
          'Banks never ask for your OTP via SMS reply or send unofficial third-party links to prevent an account block.',
      },
      riskDimensions: {
        manipulationIntensity: {
          label: 'Manipulation Intensity',
          score: 88,
          level: 'critical',
          summary: 'Combines service-loss fear with an artificial same-night deadline.',
        },
        impersonationIndicators: {
          label: 'Impersonation Indicators',
          score: 91,
          level: 'critical',
          summary: 'Uses bank branding ("HDFC Alert Team") paired with an unofficial lookalike domain.',
        },
        urgencyAndCoercion: {
          label: 'Urgency & Coercion',
          score: 90,
          level: 'critical',
          summary: 'Threatens account & UPI block tonight at 9:00 PM plus a Rs. 5,000 penalty.',
        },
        financialRisk: {
          label: 'Financial Risk',
          score: 94,
          level: 'critical',
          summary: 'Entering credentials or sharing an OTP enables immediate unauthorized account drainage.',
        },
        personalDataExposure: {
          label: 'Personal Data Exposure',
          score: 92,
          level: 'critical',
          summary: 'Targets PAN, banking login credentials, and 6-digit OTP.',
        },
        irreversibleActionRisk: {
          label: 'Irreversible Action Risk',
          score: 93,
          level: 'critical',
          summary: 'Sharing an OTP or logging into the spoofed link grants instant account access.',
        },
      },
      manipulationChain: {
        scammerTactic: 'Bank Impersonation + Tonight 9 PM Block Threat',
        psychologicalPressure: 'Fear of Losing Account Access & Penalty Anxiety',
        victimRisk: 'Clicking spoofed link or handing over live 6-digit OTP',
        dangerousRequest: 'Open lookalike URL or reply with 6-digit OTP',
        aiIntervention: 'Block link click & redirect to official bank app/card number',
        safeDecision: 'Delete SMS, share no OTP, check KYC status in official bank app',
      },
      manipulationFingerprint: [
        {
          tactic: 'Authority Impersonation + Lookalike Link',
          suspiciousPhrase: '"Your HDFC Bank account & UPI will be BLOCKED... http://hdfc-kyc-verify-portal.example/login"',
          explanation:
            'Mimics official bank SMS formatting while directing the user to an unverified external URL.',
          psychologicalEffect: 'Creates a false sense of official banking communication.',
          victimRisk: 'Entering netbanking passwords or card PINs on a credential-harvesting page.',
          safeResponse: 'Never click links in urgent SMS messages. Open your official bank app directly.',
        },
        {
          tactic: 'Artificial Deadline & Financial Penalty Threat',
          suspiciousPhrase: '"BLOCKED tonight at 9:00 PM... Update immediately to avoid Rs. 5,000 penalty"',
          explanation:
            'Pressures the recipient to act before 9:00 PM so they do not pause to check with their bank branch.',
          psychologicalEffect: 'Triggers anxiety about losing UPI/bank access and paying a fine.',
          victimRisk: 'Rushed compliance without checking whether KYC is actually due.',
          safeResponse: 'Ignore the countdown. Banks give formal advance notice and never charge instant SMS penalties.',
        },
        {
          tactic: 'Direct OTP Harvesting Request',
          suspiciousPhrase: '"reply with your registered mobile number and 6-digit OTP sent to your phone"',
          explanation:
            'Explicitly asks for a one-time password, which is the final security barrier protecting bank transactions.',
          psychologicalEffect: 'Frames OTP sharing as "instant verification" rather than transaction authorization.',
          victimRisk: 'Immediate unauthorized fund transfer or account takeover.',
          safeResponse: 'Never share an OTP with anyone, including people claiming to be bank staff.',
        },
      ],
      pressureTimeline: [
        {
          stageKey: 'initial_contact',
          stageTitle: '1. Bank Alert Impersonation',
          evidenceType: 'observed',
          summary: 'Opens as an official-sounding customer alert regarding PAN/KYC.',
          evidenceQuote: '"Dear Customer, Your HDFC Bank account & UPI..."',
          psychologicalShift: 'Captures immediate attention because it concerns essential daily banking.',
        },
        {
          stageKey: 'fear_induction',
          stageTitle: '2. Service Loss & Penalty Threat',
          evidenceType: 'observed',
          summary: 'Threatens account and UPI suspension tonight at 9 PM plus a Rs. 5,000 fine.',
          evidenceQuote: '"BLOCKED tonight at 9:00 PM... avoid Rs. 5,000 penalty"',
          psychologicalShift: 'Shifts recipient into urgency and fear of losing payment access.',
        },
        {
          stageKey: 'dangerous_request',
          stageTitle: '3. Spoofed Link & OTP Request',
          evidenceType: 'observed',
          summary: 'Directs user to an unverified URL or asks them to reply with a 6-digit OTP.',
          evidenceQuote: '"reply with your registered mobile number and 6-digit OTP"',
          psychologicalShift: 'Pushes for immediate credential/OTP surrender.',
        },
        {
          stageKey: 'intervention_point',
          stageTitle: '4. TrustBreak Intervention Point',
          evidenceType: 'inferred',
          summary: 'Before tapping the link or typing the 6-digit OTP.',
          evidenceQuote: null,
          psychologicalShift: 'Checking the official bank app directly removes all uncertainty safely.',
        },
      ],
      interventionEngine: {
        attackerGoalBelief:
          'Wants you to believe your bank account and UPI will freeze tonight unless you click their link or send your OTP.',
        exploitedEmotion: 'Anxiety about losing access to money and fear of a Rs. 5,000 penalty.',
        dangerousRequestedAction: 'Clicking an unverified KYC link or replying with a 6-digit OTP.',
        potentialConsequence: 'Account takeover and immediate unauthorized money transfers.',
        immediateInterruptAction: 'Do NOT tap the link and do NOT reply with any OTP.',
        steps: [
          {
            stepNumber: 1,
            title: 'Pause',
            instruction: 'Your bank will not suddenly block your account tonight over a single SMS.',
          },
          {
            stepNumber: 2,
            title: 'Never Share OTPs',
            instruction: 'An OTP is a secret key. Never type it into a link or reply to a message with it.',
          },
          {
            stepNumber: 3,
            title: 'Open Official App Directly',
            instruction: 'Open your bank’s official mobile app yourself (not from the SMS) to check notifications.',
          },
          {
            stepNumber: 4,
            title: 'Call Official Card Number',
            instruction: 'If unsure, call the customer care number printed on the back of your debit/credit card.',
          },
        ],
      },
      counterManipulation: {
        scripts: [
          {
            label: 'No Reply Needed (SMS)',
            context: 'Do not reply to suspicious SMS senders',
            script:
              'Do not reply to the SMS. If someone calls following up, say: "I will check my KYC status directly in my bank app or at my branch."',
          },
        ],
        verificationGuidance: [
          'Check KYC status only by opening your official banking app or visiting your nearest bank branch.',
          'Verify the official bank domain manually instead of clicking SMS links.',
        ],
        actionableRecommendations: [
          'Delete the SMS and block the sender.',
          'If you already clicked the link or shared an OTP, call your bank’s official helpline immediately to freeze transactions.',
        ],
      },
      escapePlan: {
        openingCalmMessage: 'Pause. Do not tap the link or share your OTP.',
        immediateStopWarning:
          'Sharing a 6-digit OTP lets scammers authorize transactions from your account.',
        endingInteractionGuide: [
          'Close the SMS immediately without clicking any link.',
          'Do not reply to the message.',
        ],
        independentVerificationSteps: [
          'Open your official banking app directly from your home screen.',
          'Or call the official helpline number printed on the back of your bank card.',
        ],
        trustedPersonMessageTemplate:
          'Hi, I got an SMS saying my bank account will be blocked tonight if I don’t click a KYC link or send an OTP. Can you help me verify this safely?',
      },
    },
  },
  {
    id: 'job-offer',
    title: 'Fraudulent Remote Job / Task Deposit Hook',
    subtitle: 'Fictional WhatsApp recruiter promising high daily pay after a "verification fee"',
    badge: 'TRUST & GREED HOOK',
    channel: 'whatsapp',
    sampleContent: `Hello! I am Priya from TalentBridge HR (official partner for global e-commerce brands).
You were shortlisted for a Work-From-Home Product Review role paying Rs. 3,500–6,000/day!
We already credited a Rs. 500 welcome bonus to your task wallet. To unlock your first batch of 15 high-paying tasks and withdraw your earnings, please deposit a refundable Rs. 2,000 security activation fee via UPI within 30 minutes, otherwise your slot goes to the next candidate.`,
    analysis: {
      channel: 'whatsapp',
      engine: 'rules',
      analysisSource: 'fictional-demo-fallback',
      isFictionalDemo: true,
      demoDisclaimer:
        'FICTIONAL DEMONSTRATION: This is a simulated fraudulent job/prepaid task scam scenario created for safety training and product demonstration.',
      overallAssessment: {
        riskLevel: 'HIGH RISK',
        headline: 'Advance-Fee Job & Task Wallet Manipulation Detected',
        summary:
          'The message uses flattering job shortlisting, an unrealistic daily payout, a fake Rs. 500 "wallet bonus", and a 30-minute deadline to pressure the victim into paying a Rs. 2,000 "refundable activation fee".',
        confidenceNote:
          'Strong advance-fee job scam indicators observed in the fictional WhatsApp message.',
        isInconclusive: false,
        distinctionNote:
          'Legitimate employers never ask job candidates to pay a "security activation fee" or deposit money into a task wallet to receive wages.',
      },
      riskDimensions: {
        manipulationIntensity: {
          label: 'Manipulation Intensity',
          score: 84,
          level: 'high',
          summary: 'Uses false reward ("Rs. 500 bonus") + scarcity ("slot goes to next candidate").',
        },
        impersonationIndicators: {
          label: 'Impersonation Indicators',
          score: 76,
          level: 'high',
          summary: 'Claims to be an "official partner for global e-commerce brands" via unsolicited WhatsApp.',
        },
        urgencyAndCoercion: {
          label: 'Urgency & Coercion',
          score: 80,
          level: 'high',
          summary: '30-minute countdown to forfeit the job slot.',
        },
        financialRisk: {
          label: 'Financial Risk',
          score: 89,
          level: 'critical',
          summary: 'Initial Rs. 2,000 UPI deposit often escalates into larger "unlock" demands.',
        },
        personalDataExposure: {
          label: 'Personal Data Exposure',
          score: 55,
          level: 'moderate',
          summary: 'May lead to sharing UPI IDs, bank details, or identity documents.',
        },
        irreversibleActionRisk: {
          label: 'Irreversible Action Risk',
          score: 86,
          level: 'critical',
          summary: 'UPI transfers to unknown individuals are typically irreversible.',
        },
      },
      manipulationChain: {
        scammerTactic: 'Fake High-Pay Job + "Rs. 500 Bonus" + 30-Min Scarcity',
        psychologicalPressure: 'Excitement, Hope & Fear of Missing Out (FOMO)',
        victimRisk: 'Paying an upfront deposit expecting easy high returns',
        dangerousRequest: 'Send Rs. 2,000 "refundable activation fee" via UPI',
        aiIntervention: 'Flag advance-fee trap before any UPI payment is sent',
        safeDecision: 'Refuse upfront payment, block sender, verify real job openings',
      },
      manipulationFingerprint: [
        {
          tactic: 'Trust Bait & Unrealistic Reward',
          suspiciousPhrase: '"Work-From-Home Product Review role paying Rs. 3,500–6,000/day! We already credited a Rs. 500 welcome bonus"',
          explanation:
            'Promises unusually high pay for minimal work and uses a fake wallet credit to create reciprocity.',
          psychologicalEffect: 'Creates excitement and a sense that money is already "waiting" for you.',
          victimRisk: 'Lowers skepticism toward the upcoming payment demand.',
          safeResponse: 'Remember: real jobs pay you; you never pay to unlock your salary.',
        },
        {
          tactic: 'Scarcity & Time Pressure',
          suspiciousPhrase: '"deposit a refundable Rs. 2,000 security activation fee via UPI within 30 minutes, otherwise your slot goes to the next candidate."',
          explanation:
            'Uses a 30-minute deadline and fear of losing the opportunity to prevent the candidate from researching the company.',
          psychologicalEffect: 'Triggers FOMO (fear of missing out) and rushed UPI transfer.',
          victimRisk: 'Loss of Rs. 2,000 followed by escalating "task unlock" traps.',
          safeResponse: 'Decline any job that requires an upfront deposit or activation fee.',
        },
      ],
      pressureTimeline: [
        {
          stageKey: 'initial_contact',
          stageTitle: '1. Unsolicited Shortlist & Authority Claim',
          evidenceType: 'observed',
          summary: 'Claims to represent TalentBridge HR partnered with global brands.',
          evidenceQuote: '"I am Priya from TalentBridge HR (official partner for global e-commerce brands)."',
          psychologicalShift: 'Flattery and initial curiosity.',
        },
        {
          stageKey: 'trust_building',
          stageTitle: '2. Trust Building via Fake Welcome Bonus',
          evidenceType: 'observed',
          summary: 'Claims Rs. 500 is already credited to a task wallet.',
          evidenceQuote: '"We already credited a Rs. 500 welcome bonus to your task wallet."',
          psychologicalShift: 'Creates illusion that earnings are real and already started.',
        },
        {
          stageKey: 'pressure_escalation',
          stageTitle: '3. 30-Minute Scarcity Pressure',
          evidenceType: 'observed',
          summary: 'Threatens to give the slot to another candidate in 30 minutes.',
          evidenceQuote: '"within 30 minutes, otherwise your slot goes to the next candidate."',
          psychologicalShift: 'Rushes decision-making to bypass verification.',
        },
        {
          stageKey: 'dangerous_request',
          stageTitle: '4. Upfront UPI Deposit Request',
          evidenceType: 'observed',
          summary: 'Asks for Rs. 2,000 via UPI as a "security activation fee".',
          evidenceQuote: '"deposit a refundable Rs. 2,000 security activation fee via UPI"',
          psychologicalShift: 'Turns excitement into financial commitment.',
        },
        {
          stageKey: 'intervention_point',
          stageTitle: '5. TrustBreak Intervention Point',
          evidenceType: 'inferred',
          summary: 'Before sending the Rs. 2,000 UPI payment.',
          evidenceQuote: null,
          psychologicalShift: 'Recognizing that real employers never charge activation fees stops the loss.',
        },
      ],
      interventionEngine: {
        attackerGoalBelief:
          'Wants you to believe a high-paying remote job is yours if you quickly pay a Rs. 2,000 refundable fee.',
        exploitedEmotion: 'Hope for income, excitement, and fear of losing a limited slot.',
        dangerousRequestedAction: 'Sending Rs. 2,000 via UPI to unlock tasks.',
        potentialConsequence:
          'Loss of Rs. 2,000 and exposure to escalating "deposit-to-withdraw" task scams.',
        immediateInterruptAction: 'Do NOT send any UPI payment or fee.',
        steps: [
          {
            stepNumber: 1,
            title: 'Pause',
            instruction: 'Do not let a 30-minute countdown rush you into paying money.',
          },
          {
            stepNumber: 2,
            title: 'Apply the Golden Rule',
            instruction: 'Legitimate employers NEVER ask you to pay a deposit to receive work or salary.',
          },
          {
            stepNumber: 3,
            title: 'Stop Replying & Block',
            instruction: 'Stop engaging with the WhatsApp recruiter and do not install unknown task apps.',
          },
          {
            stepNumber: 4,
            title: 'Check Official Channels',
            instruction: 'Verify job openings only on official company career websites.',
          },
        ],
      },
      counterManipulation: {
        scripts: [
          {
            label: 'Refusing Upfront Fee',
            context: 'If you choose to reply before blocking',
            script:
              'I do not pay activation fees or security deposits for employment. Please remove me from your list.',
          },
        ],
        verificationGuidance: [
          'Search the company name + "scam" or check their official careers page directly.',
        ],
        actionableRecommendations: [
          'Block and report the WhatsApp number.',
          'Do not share bank account details or Aadhaar/PAN copies with unverified recruiters.',
        ],
      },
      escapePlan: {
        openingCalmMessage: 'Pause. Real jobs do not require you to pay money to get paid.',
        immediateStopWarning: 'Do NOT send the Rs. 2,000 UPI activation fee.',
        endingInteractionGuide: [
          'Stop replying to the WhatsApp chat.',
          'Block and report the contact inside WhatsApp.',
        ],
        independentVerificationSteps: [
          'Search for the company’s official website independently to see if they hire via WhatsApp.',
        ],
        trustedPersonMessageTemplate:
          'Hi, someone on WhatsApp offered me a high-paying remote job but is asking for Rs. 2,000 within 30 minutes to activate my account. Can we double-check this together?',
      },
    },
  },
  buildRuleDemoScenario({
    id: 'family-emergency',
    title: 'Family Emergency Impersonation',
    subtitle: 'Fictional WhatsApp message pretending to be a relative in urgent trouble from a new number',
    badge: 'HIGH RISK PATTERN',
    channel: 'whatsapp',
    sampleContent:
      "Mom it's me, I lost my phone and I'm texting from a friend's new number. I had a small accident and need urgent money Rs. 18,000 for hospital bills right now. Please transfer via UPI immediately and don't tell anyone yet.",
  }),
  buildRuleDemoScenario({
    id: 'investment-scam',
    title: 'Fake Investment Opportunity',
    subtitle: 'Fictional WhatsApp/Telegram pitch promising guaranteed daily returns for an upfront deposit',
    badge: 'HIGH RISK PATTERN',
    channel: 'whatsapp',
    sampleContent:
      'VIP Trading Group: Join our SEBI-registered advisory and double your money in 7 days with 100% guaranteed returns! Deposit Rs. 10,000 today to activate your welcome bonus. Limited slots remaining tonight.',
  }),
  buildRuleDemoScenario({
    id: 'otp-theft',
    title: 'OTP Theft Manipulation',
    subtitle: 'Fictional call/SMS claiming a refund or verification requires sharing your 6-digit OTP',
    badge: 'CRITICAL HOOK PATTERN',
    channel: 'sms',
    sampleContent:
      'Your bank cashback refund of Rs. 4,500 is ready. Share the 6-digit OTP sent to your phone within 5 minutes so our officer can credit your account immediately.',
  }),
  buildRuleDemoScenario({
    id: 'screen-share',
    title: 'Screen-Sharing Manipulation',
    subtitle: 'Fictional support call asking the user to install AnyDesk/QuickSupport and share their screen',
    badge: 'CRITICAL HOOK PATTERN',
    channel: 'transcript',
    sampleContent:
      'Caller: "Your bank account will be blocked today due to a technical error. Download AnyDesk from the Play Store and share your screen with me right now so I can verify your KYC. Do not disconnect the call."',
  }),
];

function buildRuleDemoScenario(input: {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  channel: InputChannel;
  sampleContent: string;
}): DemoScenario {
  const base = analyzeWithRuleEngine(input.sampleContent, input.channel, `demo-${input.id}`);
  const { id: _ignoredId, analyzedAt: _ignoredAt, ...rest } = base;
  return {
    ...input,
    analysis: {
      ...rest,
      analysisSource: 'fictional-demo-fallback',
      isFictionalDemo: true,
      demoDisclaimer: `FICTIONAL DEMONSTRATION: This is a simulated ${input.title.toLowerCase()} scenario created for safety education.`,
    },
  };
}

export function getDemoScenarioById(id: string): DemoScenario | undefined {
  return DEMO_SCENARIOS.find((s) => s.id === id);
}
