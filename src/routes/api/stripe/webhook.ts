/**
 * QNT-0042 · Stripe webhook — `POST /api/stripe/webhook`.
 *
 * Server route (never rendered). Contract:
 *   1. verify the `Stripe-Signature` header over the RAW body (no JSON parsing
 *      before verification), with the 300 s replay tolerance;
 *   2. only then parse the event and enforce test/live isolation (`livemode`);
 *   3. resolve the order from metadata / subscription metadata / provider ref;
 *   4. apply the event through the ledger, which is idempotent by event id and
 *      grants/extends or revokes licenses accordingly;
 *   5. fail closed: without a webhook secret, on mode mismatch, or without
 *      persistence it responds 4xx/5xx and never grants anything.
 *
 * Responses: 400 invalid signature/payload/livemode mismatch, 503 not
 * configured, 200 otherwise (including duplicates and unknown orders).
 */
import { createFileRoute } from '@tanstack/react-router';
import { getPaymentLedger } from '../../../domain/payments/ledger';
import { getStripeWebhookSecret, inspectStripeEnvironment } from '../../../domain/payments/stripe-env';
import { verifyStripeSignature } from '../../../domain/payments/webhook';

type StripeEventObject = {
  id?: unknown;
  client_reference_id?: unknown;
  payment_intent?: unknown;
  subscription?: unknown;
  metadata?: Record<string, unknown>;
  subscription_details?: { metadata?: Record<string, unknown> };
  parent?: { subscription_details?: { metadata?: Record<string, unknown> } };
  lines?: { data?: { metadata?: Record<string, unknown> }[] };
};

type StripeEventPayload = {
  id?: unknown;
  type?: unknown;
  livemode?: unknown;
  data?: {
    object?: StripeEventObject;
  };
};

function json(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

function readOrderId(object: StripeEventObject | undefined): string | null {
  if (!object) return null;
  const candidates = [
    object.metadata?.['order_id'],
    object.client_reference_id,
    object.subscription_details?.metadata?.['order_id'],
    object.parent?.subscription_details?.metadata?.['order_id'],
    object.lines?.data?.[0]?.metadata?.['order_id'],
  ];
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim().length > 0) return val.trim();
  }
  return null;
}

function readProviderReference(object: StripeEventObject | undefined): string | null {
  if (!object) return null;
  if (typeof object.payment_intent === 'string' && object.payment_intent.trim().length > 0) {
    return object.payment_intent.trim();
  }
  if (typeof object.subscription === 'string' && object.subscription.trim().length > 0) {
    return object.subscription.trim();
  }
  if (typeof object.id === 'string' && object.id.trim().length > 0) {
    return object.id.trim();
  }
  return null;
}

export const Route = createFileRoute('/api/stripe/webhook')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
        const env = proc?.env ?? {};
        const secret = getStripeWebhookSecret(env);
        if (!secret) return json({ ok: false, error: 'webhook_not_configured' }, 503);

        const rawBody = await request.text();
        const signature = request.headers.get('stripe-signature');
        const check = await verifyStripeSignature(rawBody, signature, secret);
        if (!check.ok) return json({ ok: false, error: 'invalid_signature' }, 400);

        let event: StripeEventPayload;
        try {
          event = JSON.parse(rawBody) as StripeEventPayload;
        } catch {
          return json({ ok: false, error: 'invalid_payload' }, 400);
        }

        const stripeEnv = inspectStripeEnvironment(env);
        if (stripeEnv.hasSecretKey && !stripeEnv.modeMatch) {
          return json({ ok: false, error: 'stripe_mode_mismatch' }, 503);
        }
        if (typeof event.livemode === 'boolean' && stripeEnv.stripeMode !== 'unconfigured') {
          const expectsLive = stripeEnv.stripeMode === 'live';
          if (event.livemode !== expectsLive) {
            return json({ ok: false, error: 'stripe_livemode_mismatch' }, 400);
          }
        }

        const eventId = typeof event.id === 'string' ? event.id : '';
        const eventType = typeof event.type === 'string' ? event.type : '';
        if (!eventId || !eventType) return json({ ok: false, error: 'invalid_event' }, 400);

        const object = event.data?.object;
        const orderId = readOrderId(object);
        const providerReference = readProviderReference(object);

        const ledger = await getPaymentLedger();
        if (!ledger) return json({ ok: false, error: 'ledger_not_configured' }, 503);

        const result = await ledger.applyEvent({
          eventId,
          type: eventType,
          orderId,
          providerReference,
        });

        if (!result.ok) {
          // Recorded as processed, but nothing changed: never grant access here.
          return json({ ok: true, applied: false, reason: result.reason }, 200);
        }
        return json({ ok: true, applied: result.applied, orderStatus: result.record.status }, 200);
      },
    },
  },
});
