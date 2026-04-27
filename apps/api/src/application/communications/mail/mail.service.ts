import { getResendClient } from "../../../infrastructure/communications/mail/resend.client.js";
import { EmailError } from "./errors/email.error.js";
import type {
	IEmailService,
	SendMailArgs,
} from "./interfaces/email.interface.js";

export class MailService implements IEmailService {
	async send(args: SendMailArgs) {
		const client = getResendClient();
		const from =
			args.from ??
			process.env.MAIL_FROM ??
			"NukilanSalaf <noreply@example.com>";
		const to = Array.isArray(args.to) ? args.to : [args.to];

		try {
			const result = await client.emails.send({
				from,
				to,
				subject: args.subject,
				html: args.html,
			});

			if (result.error) {
				throw new EmailError("Gagal mengirim email");
			}
		} catch (error) {
			if (error instanceof EmailError) {
				throw error;
			}
			throw new EmailError(
				error instanceof Error
					? error.message
					: "Terjadi kesalahan saat mengirim email",
			);
		}
	}
}
