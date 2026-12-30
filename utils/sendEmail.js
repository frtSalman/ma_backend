import { Resend } from 'resend';
import dotenv from 'dotenv';
import {
    VERIFICATION_EMAIL_TEMPLATE,
    PASSWORD_RESET_REQUEST_TEMPLATE,
    PASSWORD_RESET_SUCCESS_TEMPLATE,
    STUDENT_INV_TEMPLATE,
    TEACHER_INV_TEMPLATE,
    PARENT_INV_TEMPLATE,
} from './emailTemplates.js';

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_ADDRESS =
    process.env.FROM_EMAIL || 'TeachFlow <noreply@teachflow.net>';

// Ortak gönderim yardımcısı (Hata yakalama ve loglama tek yerde)
const sendEmail = async ({ to, subject, html }) => {
    const { data, error } = await resend.emails.send({
        from: FROM_ADDRESS,
        to,
        subject,
        html,
    });

    if (error) {
        console.error('Resend Email Hatası:', error);
        throw new Error(error.message);
    }

    console.log('Email gönderildi, ID:', data.id);
    return data;
};

export const sendVerificationEmail = async (userEmail, verificationToken) => {
    try {
        await Promise.all([
            sendEmail({
                to: userEmail,
                subject: 'Email Adresini Doğrula! ✅',
                html: VERIFICATION_EMAIL_TEMPLATE.replace(
                    '{verificationCode}',
                    verificationToken
                ),
            }),
            sendEmail({
                to: process.env.my_mail,
                subject: 'Yeni Kullanıcı Kaydı 🔔',
                html: `${userEmail} kullanıcısı sisteme kayıt oldu. Doğrulama kodu: ${verificationToken}`,
            }),
        ]);
    } catch (error) {
        console.error('sendVerificationEmail hatası:', error);
    }
};

export const sendPasswordResetEmail = async (userEmail, resetPasswordToken) => {
    try {
        await sendEmail({
            to: userEmail,
            subject: 'Parola Yenileme Linki 🎯',
            html: PASSWORD_RESET_REQUEST_TEMPLATE.replace(
                '{resetURL}',
                `https://api.teachflow.net/reset-password/${resetPasswordToken}`
            ),
        });
    } catch (error) {
        console.error('sendPasswordResetEmail hatası:', error);
    }
};

export const sendResetSuccessEmail = async userEmail => {
    try {
        await sendEmail({
            to: userEmail,
            subject: 'Parola Yenileme İşlemi Başarılı 🙌',
            html: PASSWORD_RESET_SUCCESS_TEMPLATE,
        });
    } catch (error) {
        console.error('sendResetSuccessEmail hatası:', error);
    }
};

export const sendStudentInvitationEmail = async (userEmail, signupToken) => {
    try {
        await sendEmail({
            to: userEmail,
            subject: 'Kayıt İşlemleri 🧾',
            html: STUDENT_INV_TEMPLATE.replace(
                '{resetURL}',
                `https://api.teachflow.net/student-signup/${signupToken}`
            ),
        });
    } catch (error) {
        console.error('sendStudentInvitationEmail hatası:', error);
    }
};

export const sendParentInvitationEmail = async (userEmail, signupToken) => {
    try {
        await sendEmail({
            to: userEmail,
            subject: 'Kayıt İşlemleri 🧾',
            html: PARENT_INV_TEMPLATE.replace(
                '{resetURL}',
                `https://api.teachflow.net/parent-signup/${signupToken}`
            ),
        });
    } catch (error) {
        console.error('sendParentInvitationEmail hatası:', error);
    }
};

/* export const sendTeacherInvitationEmail = async (userEmail, signupToken) => {
    try {
        await sendEmail({
            to: userEmail,
            subject: 'Kayıt İşlemleri 🧾',
            html: TEACHER_INV_TEMPLATE.replace(
                '{resetURL}',
                `https://app.teachflow.net/teacher-signup/${signupToken}`
            ),
        });
    } catch (error) {
        console.error('sendTeacherInvitationEmail hatası:', error);
    }
}; */
