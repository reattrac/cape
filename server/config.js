import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';
try {
  loadEnvFile('.env');
} catch (e) {
  if (e.code !== 'ENOENT') throw e;
}
export const config = {
  demo: process.env.DEMO_MODE !== 'false',
  production: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT || 3001),
  url: (process.env.APP_URL || 'http://localhost:3001').replace(/\/$/, ''),
  dataDir: resolve(process.env.DATA_DIR || './data'),
  supabaseUrl: (process.env.SUPABASE_URL || '').replace(/\/$/, ''),
  supabaseKey: process.env.SUPABASE_ANON_KEY || '',
  adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  adminTotpSecret: (process.env.ADMIN_TOTP_SECRET || '').trim().replace(/\s/g, '').replace(/=+$/, '').toUpperCase(),
  clamavHost: (process.env.CLAMAV_HOST || '127.0.0.1').trim(),
  clamavPort: Number(process.env.CLAMAV_PORT || 3310),
  razorpayId: process.env.RAZORPAY_KEY_ID || '',
  razorpaySecret: process.env.RAZORPAY_KEY_SECRET || '',
  webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  resendKey: process.env.RESEND_API_KEY || '',
  onboardingEmail: process.env.EMAIL_ONBOARDING || '',
  communicationsEmail: process.env.EMAIL_COMMUNICATIONS || '',
  replyTo: process.env.EMAIL_REPLY_TO || '',
  liveCheckout: process.env.LIVE_CHECKOUT_ENABLED === 'true'
};
