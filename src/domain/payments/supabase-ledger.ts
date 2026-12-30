/**
 * Native Supabase payment & delivery ledger (service-role HTTP client).
 *
 * Used automatically whenever SUPABASE_SERVICE_ROLE_KEY + (SUPABASE_URL or
 * VITE_SUPABASE_URL) are configured — no separate Neon DATABASE_URL required.
 *
 * Security & correctness:
 *   - Prices are ALWAYS read from `plans` in Postgres (never from client).
 *   - Products without a valid `product_files` row cannot be sold/downloaded.
 *   - Webhooks are idempotent by `stripe_events.event_id`.
 *   - Renewals (`invoice.paid` on active rental) extend `licenses.expires_at`.
 *   - Refunds / failed renewals / deleted subscriptions revoke license &
 *     entitlement (`can_download = false`).
 *   - In Live/Production mode, orders created with `cs_test_` sessions NEVER
 *     unlock downloads.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { RENTAL_PERIOD_MS } from '../delivery/access';
import type { CheckoutRecord, CheckoutRecordStatus } from './checkout';
import { applyEventWith, type LedgerEvent, type LedgerOrderDraft, type PaymentLedger } from './ledger';
import { isLivePaymentEnvironment, isTestStripeReference } from './stripe-env';

type Row = Record<string, unknown>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const text = (v: unknown): string => (v === null || v === undefined ? '' : String(v));
const textOrNull = (v: unknown): string | null => (v === null || v === undefined ? null : String(v));
const numOrNull = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));
const isUuid = (v: string | null | undefined): v is string => typeof v === 'string' && UUID.test(v);

function iso(v: unknown, fallback: string): string {
  if (v instanceof Date) return v.toISOString();
  if (typeof v === 'string' && v.length > 0) return v;
  return fallback;
}

function toRecordStatus(status: string, billingModel: string | null): CheckoutRecordStatus {
  switch (status) {
    case 'paid':
      return billingModel === 'rental' ? 'active' : 'paid';
    case 'refunded':
      return 'refunded';
    case 'cancelled':
    case 'expired':
    case 'failed':
      return 'cancelled';
    default:
      return 'pending';
  }
}

function toDbStatus(record: CheckoutRecord): string {
  switch (record.status) {
    case 'paid':
    case 'active':
      return 'paid';
    case 'cancelled':
      return 'cancelled';
    case 'refunded':
      return 'refunded';
    default:
      return 'pending_payment';
  }
}

function toPaymentStatus(status: CheckoutRecordStatus): string {
  if (status === 'paid' || status === 'active') return 'succeeded';
  if (status === 'refunded') return 'refunded';
  if (status === 'cancelled') return 'cancelled';
  return 'pending';
}

export function createSupabaseLedger(supabaseUrl: string, serviceRoleKey: string): PaymentLedger {
  const client: SupabaseClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  async function resolveProductMap(productRefs: string[]): Promise<Map<string, string>> {
    const map = new Map<string, string>();
    const unique = [...new Set(productRefs.filter(Boolean))];
    if (unique.length === 0) return map;
    const { data } = await client.from('products').select('id, product_id').in('id', unique);
    for (const row of (data ?? []) as Row[]) {
      map.set(text(row.id), text(row.product_id));
    }
    return map;
  }

  async function hydrateOrders(rows: Row[]): Promise<CheckoutRecord[]> {
    if (rows.length === 0) return [];
    const orderIds = rows.map((r) => text(r.order_id)).filter(isUuid);
    const productRefs = rows.map((r) => text(r.product_ref)).filter(Boolean);
    const [prodMap, eventsRes] = await Promise.all([
      resolveProductMap(productRefs),
      orderIds.length > 0
        ? client.from('stripe_events').select('order_id, event_id').in('order_id', orderIds)
        : Promise.resolve({ data: [] as Row[] }),
    ]);

    const eventsByOrder = new Map<string, string[]>();
    for (const ev of (eventsRes.data ?? []) as Row[]) {
      const oid = text(ev.order_id);
      const eid = text(ev.event_id);
      if (!oid || !eid) continue;
      const arr = eventsByOrder.get(oid) ?? [];
      arr.push(eid);
      eventsByOrder.set(oid, arr);
    }

    return rows.map((row) => {
      const oid = text(row.order_id);
      const billing = textOrNull(row.billing_model);
      return {
        orderId: oid,
        customerId: text(row.customer_id),
        productId: prodMap.get(text(row.product_ref)) ?? text(row.product_ref),
        billingModel: billing === 'rental' ? 'rental' : 'purchase',
        amountMinor: numOrNull(row.amount_minor) ?? 0,
        currency: text(row.currency),
        status: toRecordStatus(text(row.status), billing),
        stripeSessionId: textOrNull(row.stripe_session_id),
        stripeEventIds: eventsByOrder.get(oid) ?? [],
        createdAt: iso(row.created_at, new Date(0).toISOString()),
        updatedAt: iso(row.updated_at, new Date(0).toISOString()),
      };
    });
  }

  async function ensureCustomerId(authUserId: string, email: string | null): Promise<string | null> {
    const existing = await client
      .from('customers')
      .select('customer_id')
      .eq('auth_user_id', authUserId)
      .maybeSingle();
    if (existing.data?.customer_id) return text(existing.data.customer_id);

    const inserted = await client
      .from('customers')
      .insert({
        auth_user_id: authUserId,
        email: email ?? null,
        display_name: null,
        role: 'customer',
        status: 'pending',
      })
      .select('customer_id')
      .maybeSingle();
    if (inserted.data?.customer_id) return text(inserted.data.customer_id);

    // Handle race condition or pre-existing row by email
    const retry = await client
      .from('customers')
      .select('customer_id')
      .eq('auth_user_id', authUserId)
      .maybeSingle();
    return retry.data?.customer_id ? text(retry.data.customer_id) : null;
  }

  const ledger: PaymentLedger = {
    kind: 'postgres',

    async createOrder(draft: LedgerOrderDraft): Promise<CheckoutRecord> {
      const prodRes = await client
        .from('products')
        .select('id, product_id, status, commercial_download_enabled')
        .eq('product_id', draft.productId)
        .maybeSingle();
      if (prodRes.error || !prodRes.data) {
        throw new Error('checkout_not_persistable: unknown product');
      }
      const productRef = text(prodRes.data.id);

      const planRes = await client
        .from('plans')
        .select('plan_id, price_amount_minor, currency')
        .eq('product_ref', productRef)
        .eq('billing_model', draft.billingModel)
        .eq('status', 'active')
        .gt('price_amount_minor', 0)
        .not('currency', 'is', null)
        .limit(1)
        .maybeSingle();
      if (planRes.error || !planRes.data) {
        throw new Error('checkout_not_persistable: no active plan');
      }

      const customerId = await ensureCustomerId(draft.customerAuthUserId, draft.customerEmail);
      if (!customerId) {
        throw new Error('checkout_not_persistable: customer could not be resolved');
      }

      const amountMinor = numOrNull(planRes.data.price_amount_minor) ?? 0;
      const currency = text(planRes.data.currency);
      const insertRes = await client
        .from('orders')
        .insert({
          customer_id: customerId,
          product_ref: productRef,
          plan_id: text(planRes.data.plan_id),
          status: 'pending_payment',
          amount_minor: amountMinor,
          currency,
          billing_model: draft.billingModel,
          stripe_session_id: draft.stripeSessionId,
        })
        .select('order_id, created_at, updated_at')
        .single();
      if (insertRes.error || !insertRes.data) {
        throw new Error('checkout_not_persistable: order insert failed');
      }

      const createdAt = iso(insertRes.data.created_at, new Date().toISOString());
      return {
        orderId: text(insertRes.data.order_id),
        customerId,
        productId: draft.productId,
        billingModel: draft.billingModel,
        amountMinor,
        currency,
        status: 'pending',
        stripeSessionId: draft.stripeSessionId,
        stripeEventIds: [],
        createdAt,
        updatedAt: iso(insertRes.data.updated_at, createdAt),
      };
    },

    async findByOrderId(orderId: string): Promise<CheckoutRecord | null> {
      if (!isUuid(orderId)) return null;
      const { data, error } = await client
        .from('orders')
        .select('order_id, customer_id, product_ref, status, amount_minor, currency, billing_model, stripe_session_id, created_at, updated_at')
        .eq('order_id', orderId)
        .maybeSingle();
      if (error || !data) return null;
      const rows = await hydrateOrders([data as Row]);
      return rows[0] ?? null;
    },

    async findBySessionId(sessionId: string): Promise<CheckoutRecord | null> {
      if (!sessionId) return null;
      const { data, error } = await client
        .from('orders')
        .select('order_id, customer_id, product_ref, status, amount_minor, currency, billing_model, stripe_session_id, created_at, updated_at')
        .eq('stripe_session_id', sessionId)
        .maybeSingle();
      if (error || !data) return null;
      const rows = await hydrateOrders([data as Row]);
      return rows[0] ?? null;
    },

    async findByProviderReference(providerRef: string): Promise<CheckoutRecord | null> {
      if (!providerRef) return null;
      const byOrder = await client
        .from('orders')
        .select('order_id, customer_id, product_ref, status, amount_minor, currency, billing_model, stripe_session_id, created_at, updated_at')
        .eq('provider_reference', providerRef)
        .limit(1)
        .maybeSingle();
      if (byOrder.data) {
        const rows = await hydrateOrders([byOrder.data as Row]);
        if (rows[0]) return rows[0];
      }
      const byPayment = await client
        .from('payments')
        .select('order_id')
        .eq('provider_reference', providerRef)
        .eq('provider', 'stripe')
        .limit(1)
        .maybeSingle();
      if (byPayment.data?.order_id) {
        return ledger.findByOrderId(text(byPayment.data.order_id));
      }
      return null;
    },

    async saveOrder(record: CheckoutRecord): Promise<void> {
      const now = new Date().toISOString();
      const orderUpdate: Record<string, unknown> = {
        status: toDbStatus(record),
        billing_model: record.billingModel,
        updated_at: now,
      };
      if (record.stripeSessionId !== null) {
        orderUpdate.stripe_session_id = record.stripeSessionId;
      }
      const { error: orderErr } = await client
        .from('orders')
        .update(orderUpdate)
        .eq('order_id', record.orderId);
      if (orderErr) throw new Error('order_save_failed');

      const paymentStatus = toPaymentStatus(record.status);
      const existingPay = await client
        .from('payments')
        .select('payment_id')
        .eq('order_id', record.orderId)
        .eq('provider', 'stripe')
        .maybeSingle();

      if (existingPay.data?.payment_id) {
        await client
          .from('payments')
          .update({ status: paymentStatus, updated_at: now })
          .eq('payment_id', text(existingPay.data.payment_id));
      } else {
        await client.from('payments').insert({
          order_id: record.orderId,
          provider: 'stripe',
          provider_reference: null,
          status: paymentStatus,
          amount_minor: record.amountMinor,
          currency: record.currency,
        });
      }
    },

    async listByCustomer(customerAuthUserId: string): Promise<CheckoutRecord[]> {
      const custRes = await client
        .from('customers')
        .select('customer_id')
        .eq('auth_user_id', customerAuthUserId)
        .maybeSingle();
      if (!custRes.data?.customer_id) return [];

      const { data, error } = await client
        .from('orders')
        .select('order_id, customer_id, product_ref, status, amount_minor, currency, billing_model, stripe_session_id, created_at, updated_at')
        .eq('customer_id', text(custRes.data.customer_id))
        .order('created_at', { ascending: false })
        .limit(50);
      if (error || !data) return [];
      const records = await hydrateOrders(data as Row[]);
      if (isLivePaymentEnvironment()) {
        return records.filter((r) => !isTestStripeReference(r.stripeSessionId));
      }
      return records;
    },

    async hasProcessedEvent(eventId: string): Promise<boolean> {
      if (!eventId) return false;
      const { data } = await client
        .from('stripe_events')
        .select('event_id')
        .eq('event_id', eventId)
        .maybeSingle();
      return Boolean(data?.event_id);
    },

    async recordEvent(event: LedgerEvent): Promise<void> {
      const orderId = isUuid(event.orderId) ? event.orderId : null;
      await client.from('stripe_events').upsert(
        {
          event_id: event.eventId,
          event_type: event.type,
          order_id: orderId,
          applied: true,
        },
        { onConflict: 'event_id', ignoreDuplicates: true },
      );

      if (orderId && event.providerReference) {
        const now = new Date().toISOString();
        await client
          .from('orders')
          .update({ provider_reference: event.providerReference, updated_at: now })
          .eq('order_id', orderId);
        await client
          .from('payments')
          .update({ provider_reference: event.providerReference, updated_at: now })
          .eq('order_id', orderId)
          .eq('provider', 'stripe');
      }
    },

    async applyEvent(event: LedgerEvent) {
      return applyEventWith(ledger, event);
    },

    async activeDownloadAccess(customerAuthUserId: string, productId: string) {
      const custRes = await client
        .from('customers')
        .select('customer_id')
        .eq('auth_user_id', customerAuthUserId)
        .maybeSingle();
      if (!custRes.data?.customer_id) return null;

      const prodRes = await client
        .from('products')
        .select('id')
        .eq('product_id', productId)
        .maybeSingle();
      if (!prodRes.data?.id) return null;

      const licRes = await client
        .from('licenses')
        .select('license_id, order_id, status, expires_at')
        .eq('customer_id', text(custRes.data.customer_id))
        .eq('product_ref', text(prodRes.data.id))
        .order('created_at', { ascending: false })
        .limit(5);
      if (!licRes.data || licRes.data.length === 0) return null;

      const liveMode = isLivePaymentEnvironment();
      let selected: Row | null = null;
      for (const candidate of licRes.data as Row[]) {
        if (liveMode) {
          const orderRes = await client
            .from('orders')
            .select('stripe_session_id, provider_reference')
            .eq('order_id', text(candidate.order_id))
            .maybeSingle();
          const sessionId = textOrNull(orderRes.data?.stripe_session_id);
          const providerRef = textOrNull(orderRes.data?.provider_reference);
          if (isTestStripeReference(sessionId) || isTestStripeReference(providerRef)) {
            continue;
          }
        }
        selected = candidate;
        break;
      }
      if (!selected) return null;

      const entRes = await client
        .from('entitlements')
        .select('status, can_download')
        .eq('license_id', text(selected.license_id))
        .maybeSingle();

      return {
        license: {
          licenseId: text(selected.license_id),
          orderId: text(selected.order_id),
          status: text(selected.status),
          expiresAt: textOrNull(selected.expires_at),
        },
        entitlement: {
          status: text(entRes.data?.status),
          canDownload: entRes.data?.can_download === true,
        },
      };
    },

    async grantAccessFromOrder(orderId: string, rentalPeriodMs?: number): Promise<void> {
      if (!isUuid(orderId)) return;
      const period = rentalPeriodMs ?? RENTAL_PERIOD_MS;
      const orderRes = await client
        .from('orders')
        .select('order_id, customer_id, product_ref, billing_model, status')
        .eq('order_id', orderId)
        .eq('status', 'paid')
        .maybeSingle();
      if (!orderRes.data) return;

      const existingLic = await client
        .from('licenses')
        .select('license_id, expires_at, status')
        .eq('order_id', orderId)
        .maybeSingle();

      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();

      if (existingLic.data?.license_id) {
        const licenseId = text(existingLic.data.license_id);
        if (orderRes.data.billing_model === 'rental') {
          const currentExp = Date.parse(text(existingLic.data.expires_at));
          const baseMs = Number.isFinite(currentExp) && currentExp > nowMs ? currentExp : nowMs;
          const nextExp = new Date(baseMs + period).toISOString();
          await client
            .from('licenses')
            .update({ status: 'active', expires_at: nextExp, updated_at: nowIso })
            .eq('license_id', licenseId);
          await client
            .from('entitlements')
            .update({ status: 'granted', can_download: true, updated_at: nowIso })
            .eq('license_id', licenseId);
        }
        return;
      }

      const expiresAt =
        orderRes.data.billing_model === 'rental' ? new Date(nowMs + period).toISOString() : null;
      const licInsert = await client
        .from('licenses')
        .insert({
          customer_id: text(orderRes.data.customer_id),
          product_ref: text(orderRes.data.product_ref),
          order_id: orderId,
          status: 'active',
          starts_at: nowIso,
          expires_at: expiresAt,
        })
        .select('license_id')
        .single();
      if (licInsert.error || !licInsert.data?.license_id) return;

      const entInsert = await client.from('entitlements').insert({
        customer_id: text(orderRes.data.customer_id),
        product_ref: text(orderRes.data.product_ref),
        license_id: text(licInsert.data.license_id),
        status: 'granted',
        can_download: true,
        can_view_customer_content: false,
      });
      if (entInsert.error) {
        throw new Error('entitlement_grant_failed');
      }
    },

    async revokeAccessFromOrder(orderId: string, _reason: 'refunded' | 'cancelled'): Promise<void> {
      if (!isUuid(orderId)) return;
      const nowIso = new Date().toISOString();
      const licRes = await client
        .from('licenses')
        .select('license_id')
        .eq('order_id', orderId)
        .maybeSingle();
      if (!licRes.data?.license_id) return;
      const licenseId = text(licRes.data.license_id);
      await client
        .from('licenses')
        .update({ status: 'revoked', updated_at: nowIso })
        .eq('license_id', licenseId);
      await client
        .from('entitlements')
        .update({ status: 'revoked', can_download: false, updated_at: nowIso })
        .eq('license_id', licenseId);
    },

    async productState(productId: string) {
      const [prodRes, fileRes] = await Promise.all([
        client
          .from('products')
          .select('status, commercial_download_enabled')
          .eq('product_id', productId)
          .maybeSingle(),
        client
          .from('product_files')
          .select('product_id, sha256, bytes')
          .eq('product_id', productId)
          .maybeSingle(),
      ]);
      if (!prodRes.data) return null;
      const hasValidFile = Boolean(
        fileRes.data &&
          /^[0-9a-fA-F]{64}$/.test(text(fileRes.data.sha256)) &&
          (numOrNull(fileRes.data.bytes) ?? 0) > 0,
      );
      return {
        status: text(prodRes.data.status),
        commercialDownloadEnabled: prodRes.data.commercial_download_enabled === true && hasValidFile,
      };
    },

    async recordDownloadDownloaded(
      customerAuthUserId: string,
      productId: string,
      licenseId: string | null,
      orderId: string | null,
    ): Promise<void> {
      const custRes = await client
        .from('customers')
        .select('customer_id')
        .eq('auth_user_id', customerAuthUserId)
        .maybeSingle();
      const customerId = custRes.data?.customer_id ? text(custRes.data.customer_id) : null;
      await client.from('download_events').insert({
        customer_id: customerId,
        product_id: productId,
        license_id: isUuid(licenseId) ? licenseId : null,
        order_id: isUuid(orderId) ? orderId : null,
      });
    },
  };

  return ledger;
}
