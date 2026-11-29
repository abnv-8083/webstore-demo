import Razorpay from 'razorpay';

export const isRazorpayConfigured = () => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  return Boolean(keyId && keySecret);
};

export const getRazorpayClient = () => {
  if (!isRazorpayConfigured()) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID.trim(),
    key_secret: process.env.RAZORPAY_KEY_SECRET.trim(),
  });
};

export const getRazorpayPublicKey = () => {
  return isRazorpayConfigured() ? process.env.RAZORPAY_KEY_ID.trim() : null;
};
