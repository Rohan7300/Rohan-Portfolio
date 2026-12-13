export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({
    emailDeliveryReady: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
    assistantReady: Boolean(process.env.OPENAI_API_KEY),
  }, {
    headers: { "Cache-Control": "no-store" },
  });
}