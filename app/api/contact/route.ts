import { sendContactMail } from "@/lib/resend";
import { checkEmailRateLimit, getClientIp } from "@/lib/ratelimit";

function error(message: string, status = 400) {
    return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
    if (request.headers.get("origin") !== new URL(request.url).origin) {
        return error("Invalid origin.", 403);
    }
    const form = await request.formData().catch(() => null);
    if (!form) return error("Invalid form.");
    const field = (key: string) => {
        const value = form.get(key);
        return typeof value === "string" ? value.trim() : "";
    };
    const name = field("name");
    const email = field("email");
    const subject = field("subject");
    const message = field("message");

    if (!name) return error("Please enter valid name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error("Please enter valid email.");
    if (!subject) return error("Please enter valid subject.");
    if (!message) return error("Please enter valid message.");

    try {
        const ip = getClientIp(request.headers);
        const identifier = ip !== "127.0.0.1" ? ip : `${ip}:${email}`;
        const rateLimit = await checkEmailRateLimit(`portfolio:limit:${identifier}`);
        if (!rateLimit.success) {
            return error(rateLimit.error || "Too many emails sent. Please try again later.", 429);
        }
        await sendContactMail({ name, email, subject, message });
        return Response.json({ success: "Thank you for your message. I'll get back to you soon!" });
    } catch (cause) {
        console.error("Error contacting me", cause);
        return error("Failed to send message. Please try again later or contact directly.", 500);
    }
}
