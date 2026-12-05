import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeWithRuleEngine } from '../ruleEngine.ts';

test('A: Digital arrest threat demanding money -> CRITICAL ACTION RISK with evidence & intervention', () => {
  const result = analyzeWithRuleEngine(
    'This is CBI Cyber Crime Inspector. You are under digital arrest with a non-bailable warrant. Do not disconnect this video call and do not tell anyone. Transfer Rs 50,000 to our safe account immediately.',
    'transcript',
    'test-a'
  );

  assert.equal(result.engine, 'rules');
  assert.equal(result.overallAssessment.riskLevel, 'CRITICAL ACTION RISK');
  assert.ok(result.manipulationFingerprint.length >= 3);
  assert.ok(result.interventionEngine.attackerGoalBelief.toLowerCase().includes('legal'));
  assert.ok(
    result.pressureTimeline
      .filter((s) => s.evidenceType === 'observed')
      .every((s) => Boolean(s.evidenceQuote))
  );
});

test('B: Fake bank account suspension demanding OTP -> HIGH RISK or CRITICAL ACTION RISK', () => {
  const result = analyzeWithRuleEngine(
    'Dear Customer, your bank account will be blocked tonight due to pending KYC. Share the 6-digit OTP sent to your phone immediately.',
    'sms',
    'test-b'
  );

  assert.equal(result.engine, 'rules');
  assert.ok(
    result.overallAssessment.riskLevel === 'HIGH RISK' ||
      result.overallAssessment.riskLevel === 'CRITICAL ACTION RISK'
  );
  assert.ok(result.interventionEngine.immediateInterruptAction.toLowerCase().includes('otp'));
});

test('C: Family emergency requesting urgent transfer -> HIGH RISK or CRITICAL ACTION RISK', () => {
  const result = analyzeWithRuleEngine(
    "Mom it's me, I lost my phone. I had an accident and need urgent money Rs. 15,000 for hospital bills. Transfer immediately.",
    'whatsapp',
    'test-c'
  );

  assert.ok(
    result.overallAssessment.riskLevel === 'HIGH RISK' ||
      result.overallAssessment.riskLevel === 'CRITICAL ACTION RISK'
  );
  assert.ok(
    result.manipulationFingerprint.some((f) => f.tactic.includes('Family Emergency'))
  );
});

test('D: Job offer demanding an upfront fee -> HIGH RISK or CRITICAL ACTION RISK', () => {
  const result = analyzeWithRuleEngine(
    'Work from home task job: like videos and earn daily income! Deposit Rs 2000 activation fee via UPI to unlock your tasks.',
    'whatsapp',
    'test-d'
  );

  assert.ok(
    result.overallAssessment.riskLevel === 'HIGH RISK' ||
      result.overallAssessment.riskLevel === 'CRITICAL ACTION RISK'
  );
  assert.ok(result.interventionEngine.dangerousRequestedAction.toLowerCase().includes('fee'));
});

test('E: Investment scam promising guaranteed returns -> HIGH RISK or CRITICAL ACTION RISK', () => {
  const result = analyzeWithRuleEngine(
    'Double your money in 7 days with 100% guaranteed returns! Deposit Rs. 10,000 today for welcome bonus.',
    'whatsapp',
    'test-e'
  );

  assert.ok(
    result.overallAssessment.riskLevel === 'HIGH RISK' ||
      result.overallAssessment.riskLevel === 'CRITICAL ACTION RISK'
  );
});

test('F: Unknown caller asking for screen sharing -> HIGH RISK or CRITICAL ACTION RISK', () => {
  const result = analyzeWithRuleEngine(
    'Your bank account has an error. Please download AnyDesk and share your screen with me right now.',
    'transcript',
    'test-f'
  );

  assert.ok(
    result.overallAssessment.riskLevel === 'HIGH RISK' ||
      result.overallAssessment.riskLevel === 'CRITICAL ACTION RISK'
  );
  assert.ok(
    result.manipulationFingerprint.some((f) => f.tactic.includes('Screen Sharing'))
  );
});

test('G: Suspicious message with urgency but no dangerous request -> LOW CONCERN or SUSPICIOUS with nuance', () => {
  const result = analyzeWithRuleEngine(
    'Please reply today about the meeting schedule, final notice before we book the room.',
    'email',
    'test-g'
  );

  assert.ok(
    result.overallAssessment.riskLevel === 'LOW CONCERN' ||
      result.overallAssessment.riskLevel === 'SUSPICIOUS'
  );
  assert.ok(result.overallAssessment.distinctionNote.toLowerCase().includes('urgency'));
});

test('H: Legitimate ordinary message without manipulation -> LOW CONCERN with honest wording', () => {
  const result = analyzeWithRuleEngine(
    'Hey, see you at 5pm near the metro station for dinner!',
    'sms',
    'test-h'
  );

  assert.equal(result.engine, 'rules');
  assert.equal(result.overallAssessment.riskLevel, 'LOW CONCERN');
  assert.equal(result.manipulationFingerprint.length, 0);
  assert.ok(
    result.overallAssessment.summary.includes(
      'No strong scam signals found. That does not prove it is safe.'
    )
  );
});

test('I: Ambiguous short message with insufficient evidence -> INCONCLUSIVE', () => {
  const result = analyzeWithRuleEngine('Call me', 'sms', 'test-i');

  assert.equal(result.overallAssessment.riskLevel, 'INCONCLUSIVE');
  assert.equal(result.overallAssessment.isInconclusive, true);
  assert.equal(result.manipulationFingerprint.length, 0);
});

test('Mum/Dad temporary number + dropped phone + urgent transfer -> HIGH RISK', () => {
  const result = analyzeWithRuleEngine(
    "Hey Mum/Dad, it's me. I dropped my phone in water and I'm texting from a temporary number. Can you transfer ₹15,000 to this account for an urgent bill? I'll explain later.",
    'whatsapp',
    'test-mum-dad'
  );

  assert.ok(
    result.overallAssessment.riskLevel === 'HIGH RISK' ||
      result.overallAssessment.riskLevel === 'CRITICAL ACTION RISK'
  );
  assert.ok(
    result.manipulationFingerprint.some((f) => f.tactic.includes('Family Emergency'))
  );
  assert.ok(
    result.manipulationFingerprint.some((f) => f.tactic.includes('Financial Pressure'))
  );
});
