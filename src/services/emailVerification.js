import emailjs from '@emailjs/browser';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

/**
 * Generates a random 6-digit OTP string.
 */
export function generateOtp() {
    return String(Math.floor(100000 + Math.random() * 900000));
}

/**
 * Sends the OTP to the given email via EmailJS.
 * Template variables expected: {{to_email}}, {{otp_code}}, {{job_title}}
 *
 * @param {string} toEmail  - Recipient email address
 * @param {string} otp      - 6-digit OTP
 * @param {string} jobTitle - Job title (for context in the email)
 * @returns {Promise<void>}
 */
export async function sendOtpEmail(toEmail, otp, jobTitle = 'the position') {
    if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
        throw new Error('EmailJS credentials are not configured. Add VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY to your .env file.');
    }

    await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
            to_email: toEmail,
            otp_code: otp,
            job_title: jobTitle,
        },
        PUBLIC_KEY
    );
}
