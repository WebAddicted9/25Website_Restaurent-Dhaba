const functions = require('firebase-functions');
const admin = require('firebase-admin');
const Razorpay = require('razorpay');

admin.initializeApp();

// Set these in Functions config:
// firebase functions:config:set razorpay.key_id="xxx" razorpay.key_secret="yyy"

function getRazorpayInstance() {
  const key_id = functions.config().razorpay && functions.config().razorpay.key_id;
  const key_secret = functions.config().razorpay && functions.config().razorpay.key_secret;
  if (!key_id || !key_secret) {
    throw new functions.https.HttpsError('failed-precondition', 'Razorpay keys are not set.');
  }
  return new Razorpay({ key_id, key_secret });
}

exports.createRazorpayOrder = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Login required');
  const amount = Number(data.amount);
  if (!amount || amount < 100) throw new functions.https.HttpsError('invalid-argument', 'Invalid amount');
  const razorpay = getRazorpayInstance();
  const order = await razorpay.orders.create({ amount, currency: 'INR', receipt: 'rcpt_' + Date.now() });
  return {
    razorpayOrderId: order.id,
    amount: order.amount,
    key: functions.config().razorpay.key_id
  };
});

exports.verifyRazorpaySignature = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Login required');
  const crypto = require('crypto');
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = data;
  const key_secret = functions.config().razorpay.key_secret;
  const hmac = crypto.createHmac('sha256', key_secret);
  hmac.update(razorpayOrderId + '|' + razorpayPaymentId);
  const generatedSignature = hmac.digest('hex');
  const success = generatedSignature === razorpaySignature;
  return { success };
});


