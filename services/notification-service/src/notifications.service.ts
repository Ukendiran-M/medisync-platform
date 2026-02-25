import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Twilio } from 'twilio';
import { Resend } from 'resend';

export interface NotificationPayload {
    to: string; // phone number (+91...) or email
    type: 'PA_APPROVED' | 'PA_DENIED' | 'CLAIM_PAID' | 'CLAIM_DENIED' | 'OTP' | 'GENERIC_ALERT';
    data: Record<string, any>;
    channels: ('WHATSAPP' | 'SMS' | 'EMAIL')[];
}

@Injectable()
export class NotificationService {
    private readonly logger = new Logger(NotificationService.name);
    private twilioClient: Twilio;
    private resendClient: Resend;
    private twilioWhatsAppNumber: string;
    private twilioSmsNumber: string;

    constructor(private config: ConfigService) {
        const twilioSid = config.get('TWILIO_ACCOUNT_SID');
        const twilioToken = config.get('TWILIO_AUTH_TOKEN');
        const resendKey = config.get('RESEND_API_KEY') || config.get('SENDGRID_API_KEY') || 'placeholder';

        if (twilioSid && twilioToken) {
            this.twilioClient = new Twilio(twilioSid, twilioToken);
        } else {
            this.logger.warn('Twilio credentials not set — SMS/WhatsApp disabled in dev mode');
        }
        this.resendClient = new Resend(resendKey);
        this.twilioWhatsAppNumber = config.get('TWILIO_WHATSAPP_NUMBER') || '';
        this.twilioSmsNumber = config.get('TWILIO_SMS_NUMBER') || '';
    }

    async sendNotification(payload: NotificationPayload) {
        const promises: Promise<any>[] = [];
        const messageContent = this.buildMessageContent(payload);

        if (payload.channels.includes('WHATSAPP')) {
            promises.push(this.sendWhatsApp(payload.to, messageContent.whatsapp));
        }
        if (payload.channels.includes('SMS')) {
            promises.push(this.sendSms(payload.to, messageContent.sms));
        }
        if (payload.channels.includes('EMAIL')) {
            promises.push(this.sendEmail(payload.to, messageContent.email));
        }

        const results = await Promise.allSettled(promises);
        results.forEach((res, idx) => {
            if (res.status === 'rejected') {
                this.logger.error(`Failed to send via ${payload.channels[idx]}: ${res.reason}`);
            }
        });
    }

    private async sendWhatsApp(to: string, body: string) {
        // For India, ensure number has +91 prefix
        const formattedTo = to.startsWith('+') ? to : `+91${to}`;

        await this.twilioClient.messages.create({
            body,
            from: this.twilioWhatsAppNumber,
            to: `whatsapp:${formattedTo}`,
        });
        this.logger.log(`WhatsApp sent to ${formattedTo}`);
    }

    private async sendSms(to: string, body: string) {
        const formattedTo = to.startsWith('+') ? to : `+91${to}`;
        await this.twilioClient.messages.create({
            body,
            from: this.twilioSmsNumber,
            to: formattedTo,
        });
        this.logger.log(`SMS sent to ${formattedTo}`);
    }

    private async sendEmail(to: string, emailContent: { subject: string; html: string }) {
        await this.resendClient.emails.send({
            from: 'MediSync AI Alerts <alerts@medisync.in>',
            to,
            subject: emailContent.subject,
            html: emailContent.html,
        });
        this.logger.log(`Email sent to ${to}`);
    }

    private buildMessageContent(payload: NotificationPayload) {
        const { type, data } = payload;
        let whatsapp = '';
        let sms = '';
        let email = { subject: '', html: '' };

        switch (type) {
            case 'PA_APPROVED':
                const approvalTxt = `✅ *MediSync Alert*\nPrior Auth Approved for ${data.patientName}.\nProcedure: ${data.procedure}\nApproval #: ${data.approvalNumber}\nInsurer: ${data.payer}`;
                whatsapp = approvalTxt;
                sms = approvalTxt.replace(/\*/g, ''); // Remove bold markdown for SMS
                email = {
                    subject: `Prior Auth Approved - ${data.patientName}`,
                    html: `<p>Prior authorization has been approved for <strong>${data.patientName}</strong>.</p><p>Approval Number: ${data.approvalNumber}</p>`,
                };
                break;

            case 'PA_DENIED':
                const denialTxt = `❌ *MediSync Alert*\nPrior Auth Denied for ${data.patientName}.\nProcedure: ${data.procedure}\nReason: ${data.reason}\n\nWe have automatically generated an appeal letter for review.`;
                whatsapp = denialTxt;
                sms = denialTxt.replace(/\*/g, '');
                email = {
                    subject: `Prior Auth Denied - ${data.patientName} (Action Required)`,
                    html: `<p>Prior authorization was denied. Our AI has generated an appeal draft.</p>`,
                };
                break;

            case 'CLAIM_PAID':
                const claimTxt = `💰 *MediSync Alert*\nClaim Paid: Rs. ${data.amountPaid}\nPatient: ${data.patientName}\nInsurer: ${data.payer}\nClaim #: ${data.claimNumber}`;
                whatsapp = claimTxt;
                sms = claimTxt.replace(/\*/g, '');
                email = {
                    subject: `Claim Paid: Rs. ${data.amountPaid} for ${data.patientName}`,
                    html: `<p>Payment received: Rs. ${data.amountPaid} from ${data.payer}.</p>`,
                };
                break;

            case 'OTP':
                const otpTxt = `*MediSync Security*\nYour verification code is ${data.otp}. Valid for 10 mins. Do not share.`;
                whatsapp = otpTxt;
                sms = otpTxt.replace(/\*/g, '');
                email = {
                    subject: 'MediSync Verification Code',
                    html: `<p>Your OTP is: <strong>${data.otp}</strong></p>`,
                };
                break;

            default:
                whatsapp = data.message || 'New notification from MediSync.';
                sms = whatsapp;
                email = { subject: 'MediSync Notification', html: `<p>${whatsapp}</p>` };
        }

        return { whatsapp, sms, email };
    }
}
