export type SendMailArgs = {
	to: string | string[];
	subject: string;
	html: string;
	from?: string;
};

export interface IEmailService {
	send(args: SendMailArgs): Promise<void>;
}
