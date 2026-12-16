import { lemonSqueezySetup, createCheckout } from '@lemonsqueezy/lemonsqueezy.js';
import User from '../models/User.js';
import crypto from 'crypto';

// Helper: locate the user reliably across all lifecycle webhook events
// Priority: custom_data.user_id -> saved customer ID -> normalized user email
const findUserForWebhook = async (event) => {
  const userId = event.meta?.custom_data?.user_id;
  if (userId) {
    const userById = await User.findById(userId);
    if (userById) return userById;
  }

  const customerId = event.data?.attributes?.customer_id;
  if (customerId) {
    const userByCustomer = await User.findOne({ stripeCustomerId: customerId.toString() });
    if (userByCustomer) return userByCustomer;
  }

  const email = event.data?.attributes?.user_email;
  if (email) {
    return await User.findOne({ email: email.trim().toLowerCase() });
  }

  return null;
};

export const createCheckoutSession = async (req, res) => {
  try {
    // Setup Lemon Squeezy at runtime so process.env is loaded
    lemonSqueezySetup({
      apiKey: process.env.LEMON_SQUEEZY_API_KEY,
      onError: (error) => console.error('Lemon Squeezy Error:', error),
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
      console.error('Lemon Squeezy Checkout Error:', error);
      return res.status(500).json({ success: false, message: 'Could not create checkout session' });
    }

    res.json({ success: true, url: data.data.attributes.url });
  } catch (error) {
    console.error('Lemon Squeezy Checkout Exception:', error);
    res.status(500).json({ success: false, message: 'Could not create checkout session' });
  }
};

export const handleWebhook = async (req, res) => {
  try {
    const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
    const signature = req.headers['x-signature'];

    if (!secret) {
      return res.status(500).send('Webhook secret missing');
    }

    // Verify the Lemon Squeezy signature using HMAC SHA256 + constant-time comparison
    const hmac = crypto.createHmac('sha256', secret);
    const digest = Buffer.from(hmac.update(req.body).digest('hex'), 'utf8');
    const signatureBuffer = Buffer.from(signature || '', 'utf8');

    if (
      digest.length !== signatureBuffer.length ||
      !crypto.timingSafeEqual(digest, signatureBuffer)
    ) {
      console.error('Lemon Squeezy Webhook signature verification failed');
      return res.status(400).send('Webhook signature verification failed');
    }

    // Parse the JSON now that signature verification succeeded
    const event = JSON.parse(req.body.toString());
    const eventName = event.meta?.event_name;
    const status = event.data?.attributes?.status;
    const customerId = event.data?.attributes?.customer_id;

    const user = await findUserForWebhook(event);
    if (!user) {
      console.warn(`Lemon Squeezy webhook (${eventName}): no matching user found.`);
      return res.json({ received: true });
    }

    // Map Lemon Squeezy subscription lifecycle events to plan state
    switch (eventName) {
      case 'subscription_created':
      case 'subscription_resumed': {
        user.plan = 'pro';
        if (customerId) user.stripeCustomerId = customerId.toString();
        await user.save();
        console.log(`User ${user._id} upgraded to PRO via ${eventName}`);
        break;
      }

      case 'subscription_updated': {
        // Active / on_trial keeps Pro; expired / unpaid downgrades to Free.
        // Note: 'cancelled' keeps Pro until billing period ends (when subscription_expired fires).
        if (customerId) user.stripeCustomerId = customerId.toString();
        if (status === 'active' || status === 'on_trial') {
          user.plan = 'pro';
        } else if (status === 'expired' || status === 'unpaid') {
          user.plan = 'free';
        }
        await user.save();
        console.log(`User ${user._id} updated via subscription_updated (status=${status}, plan=${user.plan})`);
        break;
      }

      case 'subscription_expired': {
        user.plan = 'free';
        await user.save();
        console.log(`User ${user._id} downgraded to FREE via subscription_expired`);
        break;
      }

      case 'subscription_cancelled': {
        // Users retain Pro access until the end of their paid billing cycle;
        // Lemon Squeezy will fire subscription_expired when access actually ends.
        if (status === 'expired') {
          user.plan = 'free';
          await user.save();
        }
        console.log(`User ${user._id} cancelled subscription (status=${status}, plan=${user.plan})`);
        break;
      }

      case 'subscription_payment_failed': {
        if (status === 'unpaid' || status === 'expired') {
          user.plan = 'free';
          await user.save();
        }
        console.warn(`Payment failed for user ${user._id} (status=${status}, plan=${user.plan})`);
        break;
      }

      default:
        console.log(`Unhandled Lemon Squeezy event: ${eventName}`);
    }

    // Always return 200 to acknowledge receipt of verified events
    return res.json({ received: true });
  } catch (err) {
    console.error(`Webhook Error: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
};
