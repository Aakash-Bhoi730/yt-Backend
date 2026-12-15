import { Injectable, Logger } from '@nestjs/common';

/**
 * Sends the emails TrackFlow needs. For now it only prints them to the backend console, which is enough to develop
 * the password reset flow without a mail server. To send real mail, replace the body of `sendMail` (for example with
 * nodemailer and SMTP settings from .env); nothing else needs to change.
 */
@Injectable()
export class MailerService {
  private readonly logger = new Logger('Mailer');

  async sendMail(to: string, subject: string, text: string): Promise<void> {
    this.logger.warn(`DEV MAIL (not sent)\nTo: ${to}\nSubject: ${subject}\n\n${text}`);
  }
}
