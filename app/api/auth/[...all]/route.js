import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handle(request, method) {
	if (method === "POST") {
		const path = new URL(request.url).pathname.replace(/^\/api\/auth/, "");
		const needsEmail = ["/sign-up/email", "/send-verification-email", "/request-password-reset", "/reset-password"];
		if (needsEmail.includes(path) && (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM)) {
			return Response.json({ message: "Account email delivery is not configured yet." }, { status: 503 });
		}
	}

	const handlers = toNextJsHandler(getAuth());
	return handlers[method](request);
}

export async function GET(request) {
	return handle(request, "GET");
}

export async function POST(request) {
	return handle(request, "POST");
}