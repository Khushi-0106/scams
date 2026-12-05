import { DEMO_SCENARIOS } from '../server/fallbackScenarios.ts';

export default function handler(
  req: { method?: string },
  res: { status: (code: number) => { json: (data: unknown) => void } }
) {
  if (req.method && req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  res.status(200).json({
    scenarios: DEMO_SCENARIOS.map((s) => ({
      id: s.id,
      title: s.title,
      subtitle: s.subtitle,
      badge: s.badge,
      channel: s.channel,
      sampleContent: s.sampleContent,
    })),
  });
}
