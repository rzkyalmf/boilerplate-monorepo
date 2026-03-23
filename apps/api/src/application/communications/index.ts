import { MailService } from "./mail/mail.service.js";
import { StorageService } from "./storage/storage.service.js";

export const mailService = new MailService();
export const storageService = new StorageService();
