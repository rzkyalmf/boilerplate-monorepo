import { Resend } from "resend";
import { EmailError } from "../../../application/communications/mail/errors/email.error.js";

let resendClient: Resend | null = null;

export function getResendClient() {
	if (resendClient) {
		return resendClient;
	}

	const apiKey = (process.env.RESEND_API_KEY ?? "").trim();
	if (!apiKey) {
		throw new EmailError("RESEND_API_KEY belum diset");
	}

	resendClient = new Resend(apiKey);
	return resendClient;
}
