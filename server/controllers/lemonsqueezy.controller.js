import { lemonSqueezySetup, createCheckout } from '@lemonsqueezy/lemonsqueezy.js';
import mongoose from 'mongoose';
import User from '../models/User.js';
import crypto from 'crypto';

// Strip CR/LF characters before logging external strings (prevents Log Injection / CWE-117)
const sanitizeLogValue = (value) =>
  String(value ?? 'unknown')
    .replace(/[\r\n]/g, '')
    .slice(0, 120);

// Helper: locate the user safely across all lifecycle webhook events
// Validates primitive types + ObjectId format and uses explicit $eq to prevent NoSQL injection
const findUserForWebhook = async (event) => {
  const userId = event.meta?.custom_data?.user_id;
  if (typeof userId === 'string' && mongoose.Types.ObjectId.isValid(userId)) {
    const userById = await User.findById(userId);
    if (userById) return userById;
  }

  const customerId = event.data?.attributes?.customer_id;
  if (typeof customerId === 'string' || typeof customerId === 'number') {
    const userByCustomer = await User.findOne({
      stripeCustomerId: { $eq: String(customerId) },
    });
    if (userByCustomer) return userByCustomer;
  }

  const email = event.data?.attributes?.user_email;
  if (typeof email === 'string' && email.trim().length > 0) {
    return await User.findOne({
      email: { $eq: email.trim().toLowerCase() },
    });
  }

  return null;
};

export const createCheckoutSession = async (req, res) => {
  try {
    // Setup Lemon Squeezy at runtime so process.env is loaded
    lemonSqueezySetup({
      apiKey: process.env.LEMON_SQUEEZY_API_KEY,
      onError: (error) => console.error('Lemon Squeezy Error:', sanitizeLogValue(error?.message)),
    });
    const userId = req.userId;

    const storeId = process.env.LEMON_SQUEEZY_STORE_ID;
    const variantId = process.env.LEMON_SQUEEZY_VARIANT_ID;

    if (!storeId || !variantId || !process.env.LEMON_SQUEEZY_API_KEY) {
      console.warn('Lemon Squeezy keys are missing.');
      return res
        .status(500)
        .json({ success: false, message: 'Payment gateway not fully configured yet.' });
    }

    const { data, error } = await createCheckout(storeId, variantId, {
      checkoutData: {
        custom: {
          user_id: userId.toString(), // Passed through so webhooks know which user paid
        },
      },
      checkoutOptions: {
        embed: false,
      },
    });

    if (error) {
      console.error('Lemon Squeezy Checkout Error:', sanitizeLogValue(error?.message));
      return res.status(500).json({ success: false, message: 'Could not create checkout session' });
    }

    return res.json({ success: true, url: data.data.attributes.url });
  } catch (error) {
    console.error('Lemon Squeezy Checkout Exception:', sanitizeLogValue(error?.message));
    return res.status(500).json({ success: false, message: 'Could not create checkout session' });
  }
};

export const handleWebhook = async (req, res) => {
  try {
    const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
    const signature = req.headers['x-signature'];

    if (!secret) {
      return res.status(500).json({ success: false, message: 'Webhook secret missing' });
    }

    // Verify the Lemon Squeezy signature using HMAC SHA256 + constant-time comparison
    const hmac = crypto.createHmac('sha256', secret);
    const digest = Buffer.from(hmac.update(req.body).digest('hex'), 'utf8');
    const signatureBuffer = Buffer.from(typeof signature === 'string' ? signature : '', 'utf8');

    if (
      digest.length !== signatureBuffer.length ||
      !crypto.timingSafeEqual(digest, signatureBuffer)
    ) {
      console.error('Lemon Squeezy Webhook signature verification failed');
      return res.status(400).json({ success: false, message: 'Webhook signature verification failed' });
    }

    // Parse the JSON now that signature verification succeeded
    const event = JSON.parse(req.body.toString());
    const eventName = typeof event.meta?.event_name === 'string' ? event.meta.event_name : 'unknown';
    const status = typeof event.data?.attributes?.status === 'string' ? event.data.attributes.status : 'unknown';
    const customerId = event.data?.attributes?.customer_id;

    const safeEventName = sanitizeLogValue(eventName);
    const safeStatus = sanitizeLogValue(status);

    const user = await findUserForWebhook(event);
    if (!user) {
      console.warn('Lemon Squeezy webhook: no matching user found for event', safeEventName);
      return res.json({ received: true });
    }

    // Map Lemon Squeezy subscription lifecycle events to plan state
    switch (eventName) {
      case 'subscription_created':
      case 'subscription_resumed': {
        user.plan = 'pro';
        if (typeof customerId === 'string' || typeof customerId === 'number') {
          user.stripeCustomerId = String(customerId);
        }
        await user.save();
        console.log('User upgraded to PRO:', user._id.toString(), 'event:', safeEventName);
        break;
      }

      case 'subscription_updated': {
        if (typeof customerId === 'string' || typeof customerId === 'number') {
          user.stripeCustomerId = String(customerId);
        }
        if (status === 'active' || status === 'on_trial') {
          user.plan = 'pro';
        } else if (status === 'expired' || status === 'unpaid') {
          user.plan = 'free';
        }
        await user.save();
        console.log('User subscription updated:', user._id.toString(), 'status:', safeStatus, 'plan:', user.plan);
        break;
      }

      case 'subscription_expired': {
        user.plan = 'free';
        await user.save();
        console.log('User downgraded to FREE via subscription_expired:', user._id.toString());
        break;
      }

      case 'subscription_cancelled': {
        if (status === 'expired') {
          user.plan = 'free';
          await user.save();
        }
        console.log('User cancelled subscription:', user._id.toString(), 'status:', safeStatus, 'plan:', user.plan);
        break;
      }

      case 'subscription_payment_failed': {
        if (status === 'unpaid' || status === 'expired') {
          user.plan = 'free';
          await user.save();
        }
        console.warn('Payment failed for user:', user._id.toString(), 'status:', safeStatus, 'plan:', user.plan);
        break;
      }

      default:
        console.log('Unhandled Lemon Squeezy event:', safeEventName);
    }

    // Always return 200 JSON to acknowledge receipt of verified events
    return res.json({ received: true });
  } catch (err) {
    console.error('Webhook processing error:', sanitizeLogValue(err?.message));
    return res.status(400).json({ success: false, message: 'Invalid webhook payload' });
  }
};
