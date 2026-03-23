import {
	mailService as defaultMailService,
	storageService as defaultStorageService,
} from "../../../../application/communications/index.js";
import type { IEmailService } from "../../../../application/communications/mail/interfaces/email.interface.js";
import type { IStorageService } from "../../../../application/communications/storage/interfaces/storage.interface.js";
import { NotFoundError } from "../../../../shared/errors/app-error.js";
import type { SampleRepository } from "../../infrastructure/repositories/sample.repository.js";
import type {
	CreateSampleInput,
	SampleListFilters,
	UpdateSampleInput,
} from "../../infrastructure/types/sample.types.js";
import { SampleDTO } from "../dtos/sample.dto.js";

export class SampleService {
	constructor(
		private readonly repository: SampleRepository,
		private readonly mail: IEmailService = defaultMailService,
		private readonly storage: IStorageService = defaultStorageService,
	) {}

	getAll(filters: SampleListFilters = {}) {
		return this.repository
			.findAll(filters)
			.map((item) => new SampleDTO(item).forList());
	}

	create(input: CreateSampleInput) {
		const item = this.repository.create(input);
		return new SampleDTO(item).forList();
	}

	getOne(id: string) {
		const item = this.repository.findOne(id);
		if (!item) {
			throw new NotFoundError("Sample tidak ditemukan");
		}
		return new SampleDTO(item).forList();
	}

	update(id: string, input: UpdateSampleInput) {
		const item = this.repository.update(id, input);
		if (!item) {
			throw new NotFoundError("Sample tidak ditemukan");
		}
		return new SampleDTO(item).forList();
	}

	delete(id: string) {
		const isDeleted = this.repository.delete(id);
		if (!isDeleted) {
			throw new NotFoundError("Sample tidak ditemukan");
		}
	}

	async sendDemoEmail(to: string) {
		await this.mail.send({
			to,
			subject: "Sample Mail Test",
			html: "<p>Email test dari module sample berhasil dikirim.</p>",
		});
	}

	async getDemoSignedUrl(key: string, folder?: string) {
		return this.storage.getSignedUrl({
			key,
			folder: folder ?? "sample",
			expiresInSeconds: 60,
		});
	}

	async uploadDemoFile(args: {
		key: string;
		content: string;
		folder?: string;
		contentType?: string;
	}) {
		return this.storage.uploadFile({
			key: args.key,
			folder: args.folder ?? "sample",
			body: Buffer.from(args.content, "utf8"),
			contentType: args.contentType ?? "text/plain",
		});
	}

	async deleteDemoFile(args: { key: string; folder?: string }) {
		return this.storage.deleteFile({
			key: args.key,
			folder: args.folder ?? "sample",
		});
	}
}
