export default function handler(
  _req: unknown,
  res: { status: (code: number) => { json: (data: unknown) => void } }
) {
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  res.status(200).json({
    ok: true,
    geminiConfigured,
    activeEngine: geminiConfigured ? 'ai' : 'rules',
    model: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
  });
}
