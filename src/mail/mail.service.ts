import { Injectable, Logger } from '@nestjs/common';

/**
 * Sends the emails TrackFlow needs. For now it only prints them to the backend console, which is enough to develop
 * the password reset flow without a mail server. To send real mail, replace the body of `send` (for example with
 * nodemailer and SMTP settings from .env); nothing else needs to change.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger('Mail');

  sendPasswordReset(to: string, name: string, link: string): Promise<void> {
    return this.send(to, 'Reset your TrackFlow password', `Hi ${name},\n\nUse this link to choose a new password. It works once and expires in 1 hour:\n${link}\n\nIf you did not ask for this, you can ignore this email.`);
  }

  private async send(to: string, subject: string, text: string): Promise<void> {
    this.logger.warn(`DEV MAIL (not sent)\nTo: ${to}\nSubject: ${subject}\n\n${text}`);
  }
}
