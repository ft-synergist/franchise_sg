'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';
import TurnstileWidget from '@/app/components/TurnstileWidget';

const BILLING_UEN = process.env.NEXT_PUBLIC_BILLING_UEN || '201538542M';
const BILLING_ENTITY_NAME =
    process.env.NEXT_PUBLIC_BILLING_ENTITY_NAME ||
    'FT SYNERGIST PTE. LTD. (Interim Billing Operator for Franchise.sg)';

interface CheckoutState {
    brand_name: string;
    contact_name: string;
    contact_email: string;
    contact_phone: string;
    uen: string;
    payment_method: 'invoice' | 'paynow';
    agree_terms: boolean;
    _hp: string;
}

function CheckoutForm() {
    const searchParams = useSearchParams();

    const initialBrand = searchParams.get('brand') || searchParams.get('brand_name') || '';
    const initialContact = searchParams.get('contact') || searchParams.get('name') || '';
    const initialEmail = searchParams.get('email') || '';
    const initialPhone = searchParams.get('phone') || '';
    const initialUen = searchParams.get('uen') || '';

    const [form, setForm] = useState<CheckoutState>({
        brand_name: initialBrand,
        contact_name: initialContact,
        contact_email: initialEmail,
        contact_phone: initialPhone,
        uen: initialUen,
        payment_method: 'invoice',
        agree_terms: false,
        _hp: '',
    });

    useEffect(() => {
        setForm((prev) => ({
            ...prev,
            brand_name: prev.brand_name || initialBrand,
            contact_name: prev.contact_name || initialContact,
            contact_email: prev.contact_email || initialEmail,
            contact_phone: prev.contact_phone || initialPhone,
            uen: prev.uen || initialUen,
        }));
    }, [initialBrand, initialContact, initialEmail, initialPhone, initialUen]);

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [transactionId, setTransactionId] = useState('');
    const [errorText, setErrorText] = useState('');
    const [turnstileToken, setTurnstileToken] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleCheckoutSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorText('');

        if (!form.brand_name.trim()) {
            setErrorText('Please enter your official Franchise Brand Name.');
            setLoading(false);
            return;
        }

        if (!form.contact_name.trim()) {
            setErrorText('Please enter the authorized representative name.');
            setLoading(false);
            return;
        }

        if (!form.contact_email.trim()) {
            setErrorText('Please enter a valid official corporate email address.');
            setLoading(false);
            return;
        }

        if (!form.agree_terms) {
            setErrorText('Please confirm agreement to the Terms, Verification Policy, and PDPA Privacy Policy.');
            setLoading(false);
            return;
        }

        const prefix = form.payment_method === 'invoice' ? 'FSG-INV-' : 'FSG-PN-';
        const generatedTxId = prefix + Math.random().toString(36).substring(2, 8).toUpperCase();

        try {
            const res = await fetch('/api/notify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'brand_payment_onboarding',
                    data: {
                        brand_name: form.brand_name,
                        contact_name: form.contact_name,
                        contact_email: form.contact_email,
                        contact_phone: form.contact_phone,
                        uen: form.uen,
                        payment_method: form.payment_method,
                        amount_sgd: 600,
                        transaction_id: generatedTxId,
                        plan_name: 'Featured Brand Partner Placement (12 Months)',
                        consent_accepted: true,
                        policy_version: '2026-12-v1',
                        turnstile_token: turnstileToken,
                        _hp: form._hp,
                        timestamp: new Date().toISOString(),
                    },
                }),
            });

            if (!res.ok) {
                const errJson = await res.json().catch(() => ({}));
                throw new Error(errJson.error || 'Unable to log onboarding request. Please try again.');
            }

            trackEvent('partner_onboarding_submitted', {
                brand_name: form.brand_name,
                payment_method: form.payment_method,
            });

            setTransactionId(generatedTxId);
            setSuccess(true);
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : 'Onboarding request error encountered. Please try again.';
            console.error('Checkout submission exception:', err);
            setErrorText(message);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="max-w-2xl mx-auto bg-slate-900 border border-teal-500/30 rounded-3xl p-8 sm:p-12 text-white shadow-2xl space-y-6 text-left">
                <div className="w-16 h-16 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-400 flex items-center justify-center text-3xl font-extrabold mx-auto">
                    ✓
                </div>

                <div className="text-center space-y-2">
                    <span className="bg-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-amber-500/30">
                        Pending Payment Verification
                    </span>
                    <h2 className="text-3xl font-black text-white tracking-tight pt-2">
                        Onboarding Request Logged
                    </h2>
                    <p className="text-sm text-slate-300 max-w-lg mx-auto">
                        Your <strong>Featured Brand Partner Placement</strong> request for{' '}
                        <strong>{form.brand_name}</strong> (S$600/year Net) has been recorded and queued for verification.
                    </p>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-3 text-xs">
                    <div className="flex justify-between border-b border-slate-800 pb-2 gap-4">
                        <span className="text-slate-400">Reference ID:</span>
                        <span className="font-mono font-bold text-teal-400">{transactionId}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-2 gap-4">
                        <span className="text-slate-400">Brand Partner:</span>
                        <span className="font-semibold text-slate-200">{form.brand_name}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-2 gap-4">
                        <span className="text-slate-400">Authorized Contact:</span>
                        <span className="font-semibold text-slate-200 text-right">
                            {form.contact_name} ({form.contact_email})
                        </span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-2 gap-4">
                        <span className="text-slate-400">Billing Status:</span>
                        <span className="font-bold text-amber-300 uppercase text-right">
                            {form.payment_method === 'invoice'
                                ? 'Pending Corporate Invoice Issuance (Net 14)'
                                : 'Pending PayNow Verification'}
                        </span>
                    </div>
                    <div className="flex justify-between pt-1 gap-4">
                        <span className="text-slate-400">Placement Activation:</span>
                        <span className="font-bold text-slate-200 text-right">
                            Within 1 business day of payment verification
                        </span>
                    </div>
                </div>

                <div className="bg-teal-950/40 border border-teal-500/30 rounded-2xl p-5 text-xs text-teal-200 space-y-2">
                    <h4 className="font-bold text-teal-300 uppercase tracking-wider">What Happens Next?</h4>
                    <ul className="list-disc pl-4 space-y-1 text-slate-300 leading-relaxed">
                        <li>
                            {form.payment_method === 'invoice' ? (
                                <>
                                    Our team will issue an official Singapore Corporate Invoice (S$600.00 Net, 14-day terms) to{' '}
                                    <strong>{form.contact_email}</strong>.
                                </>
                            ) : (
                                <>
                                    Please complete your PayNow transfer to UEN <code>{BILLING_UEN}</code> using reference{' '}
                                    <strong>{transactionId}</strong>. Our desk verifies transfers within 1 business day.
                                </>
                            )}
                        </li>
                        <li>
                            Once payment is verified, your brand profile receives{' '}
                            <strong>Featured Brand Partner Placement</strong> and{' '}
                            <strong>Priority Franchisor Introduction</strong> workflow routing.
                        </li>
                        <li>
                            Independent verification status remains assessed separately from commercial placement.
                        </li>
                    </ul>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4 justify-center">
                    <Link
                        href="/"
                        className="inline-flex items-center justify-center bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition-all"
                    >
                        Return to Directory &rarr;
                    </Link>
                    <Link
                        href="/terms"
                        className="inline-flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition-all border border-slate-700"
                    >
                        View Governance Policy
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
            {/* Left Column: Commercial Plan Summary & Verification Firewall */}
            <div className="lg:col-span-5 space-y-6">
                <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-teal-500/30 rounded-3xl p-6 sm:p-8 text-white space-y-6 shadow-xl">
                    <div className="inline-flex items-center gap-2 bg-teal-500/20 border border-teal-500/30 text-teal-300 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest">
                        Commercial Listing Package
                    </div>

                    <div>
                        <h2 className="text-2xl font-black text-white tracking-tight">Featured Brand Partner</h2>
                        <p className="text-xs text-slate-300 mt-1">
                            12-Month Franchise.sg Featured Placement &amp; Priority Enquiry Intro
                        </p>
                    </div>

                    <div className="border-t border-b border-slate-800 py-4 my-4 flex items-baseline justify-between">
                        <div>
                            <span className="text-xs text-slate-400 line-through block">Standard Rate: S$1,200/yr</span>
                            <span className="text-3xl font-black text-teal-400">S$600</span>
                            <span className="text-xs text-slate-300 ml-1.5 font-medium">/ year (Net)</span>
                        </div>
                        <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                            50% Founding Rate
                        </span>
                    </div>

                    <div className="space-y-3 text-xs">
                        <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
                            Included Partner Deliverables:
                        </h4>

                        <div className="flex items-start gap-2.5 text-slate-300">
                            <span className="text-teal-400 font-bold">✓</span>
                            <span>
                                <strong>Featured Brand Partner Placement:</strong> Spotlight banner &amp; priority directory positioning labeled clearly as Featured Partner.
                            </span>
                        </div>
                        <div className="flex items-start gap-2.5 text-slate-300">
                            <span className="text-teal-400 font-bold">✓</span>
                            <span>
                                <strong>Priority Franchisor Introduction:</strong> Qualified prospective franchisee FDD enquiries are prioritized and released to your designated BD contact.
                            </span>
                        </div>
                        <div className="flex items-start gap-2.5 text-slate-300">
                            <span className="text-teal-400 font-bold">✓</span>
                            <span>
                                <strong>Annual Profile Refresh &amp; SEO Exposure:</strong> Structured brand data hygiene and indexing across Singapore &amp; regional discovery searches.
                            </span>
                        </div>
                        <div className="flex items-start gap-2.5 text-slate-300">
                            <span className="text-teal-400 font-bold">✓</span>
                            <span>
                                <strong>Transparent Governance:</strong> Independent directory verification status is assessed separately and cannot be purchased.
                            </span>
                        </div>
                    </div>

                    <div className="pt-3 text-[11px] text-slate-400 border-t border-slate-800/80 leading-relaxed">
                        Online card &amp; recurring Stripe billing launching in Phase 1 &mdash; Corporate Invoice &amp; PayNow are verified manually within 1 business day.
                    </div>
                </div>
            </div>

            {/* Right Column: Onboarding & Billing Selection */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-md">
                <div className="border-b border-slate-100 pb-4 mb-6">
                    <div className="inline-flex items-center gap-1.5 bg-teal-50 border border-teal-200 text-teal-800 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md mb-2">
                        Manual Billing Verification &middot; 1 Business Day SLA
                    </div>
                    <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                        Complete Brand Onboarding
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                        Enter authorized corporate details and select Corporate Invoice or PayNow settlement.
                    </p>
                </div>

                {errorText && (
                    <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl">
                        {errorText}
                    </div>
                )}

                <form onSubmit={handleCheckoutSubmit} className="space-y-6">
                    {/* Honeypot field */}
                    <input
                        type="text"
                        name="_hp"
                        value={form._hp}
                        onChange={handleChange}
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        className="sr-only"
                    />

                    {/* Section 1: Franchisor Details */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                            1. Franchisor Details
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                                    Franchise Brand Name *
                                </label>
                                <input
                                    type="text"
                                    name="brand_name"
                                    required
                                    value={form.brand_name}
                                    onChange={handleChange}
                                    placeholder="e.g. Jie Bakery / Pawa Bakery"
                                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                                    Singapore UEN (Optional)
                                </label>
                                <input
                                    type="text"
                                    name="uen"
                                    value={form.uen}
                                    onChange={handleChange}
                                    placeholder="e.g. 201833611G"
                                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                                    Authorized Contact Name *
                                </label>
                                <input
                                    type="text"
                                    name="contact_name"
                                    required
                                    value={form.contact_name}
                                    onChange={handleChange}
                                    placeholder="Full Name"
                                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                                    Corporate Email Address *
                                </label>
                                <input
                                    type="email"
                                    name="contact_email"
                                    required
                                    value={form.contact_email}
                                    onChange={handleChange}
                                    placeholder="bd@brand.com.sg"
                                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                                    Contact Phone (Optional)
                                </label>
                                <input
                                    type="text"
                                    name="contact_phone"
                                    value={form.contact_phone}
                                    onChange={handleChange}
                                    placeholder="+65 9XXX XXXX"
                                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Payment Method Selection */}
                    <div className="space-y-4 pt-2">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                            2. Select Billing Method
                        </h3>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setForm((prev) => ({ ...prev, payment_method: 'invoice' }))}
                                className={`p-3.5 rounded-2xl border text-center transition-all ${
                                    form.payment_method === 'invoice'
                                        ? 'border-teal-600 bg-teal-50/70 text-teal-900 ring-2 ring-teal-500/30 font-bold'
                                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 font-medium'
                                }`}
                            >
                                <div className="text-xs font-bold uppercase">Corporate Tax Invoice</div>
                                <div className="text-[10px] text-slate-500 mt-0.5">Net 14 Days &middot; Bank Transfer</div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setForm((prev) => ({ ...prev, payment_method: 'paynow' }))}
                                className={`p-3.5 rounded-2xl border text-center transition-all ${
                                    form.payment_method === 'paynow'
                                        ? 'border-teal-600 bg-teal-50/70 text-teal-900 ring-2 ring-teal-500/30 font-bold'
                                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 font-medium'
                                }`}
                            >
                                <div className="text-xs font-bold uppercase">PayNow Corporate</div>
                                <div className="text-[10px] text-slate-500 mt-0.5">Singapore UEN Transfer</div>
                            </button>
                        </div>

                        {form.payment_method === 'invoice' && (
                            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
                                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                                    Corporate Billing (Net 14 Days)
                                </h4>
                                <p className="text-[11px] text-slate-600 leading-relaxed">
                                    An official Singapore invoice for <strong>S$600.00 Net</strong> will be issued to{' '}
                                    <strong>{form.contact_email || 'your corporate email'}</strong> with bank transfer instructions. Featured Brand Partner placement activates upon payment verification.
                                </p>
                            </div>
                        )}

                        {form.payment_method === 'paynow' && (
                            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                                            PayNow Entity UEN
                                        </span>
                                        <span className="text-sm font-mono font-black text-slate-900">{BILLING_UEN}</span>
                                        <span className="text-xs text-slate-500 block">{BILLING_ENTITY_NAME}</span>
                                    </div>
                                    <div className="bg-teal-600 text-white font-black text-xs px-3 py-1.5 rounded-lg uppercase tracking-wider shrink-0">
                                        S$600.00 Net
                                    </div>
                                </div>
                                <p className="text-[11px] text-slate-600 leading-relaxed bg-white border border-slate-200 p-3 rounded-xl">
                                    <strong>Instructions:</strong> Enter UEN <code>{BILLING_UEN}</code> in your Singapore corporate banking app (DBS, OCBC, UOB, HSBC, Standard Chartered) with reference{' '}
                                    <strong>
                                        {form.brand_name
                                            ? form.brand_name.replace(/[^a-zA-Z0-9]/g, '').substring(0, 10).toUpperCase() || 'BRAND'
                                            : 'BRAND'}
                                        -FSG
                                    </strong>
                                    . Transfers are verified within 1 business day before activation.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Section 3: Explicit PDPA & Governance Consent */}
                    <div className="pt-2 space-y-4">
                        <label className="flex items-start gap-2.5 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.agree_terms}
                                onChange={(e) => setForm((prev) => ({ ...prev, agree_terms: e.target.checked }))}
                                required
                                className="mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                            />
                            <span className="text-[11px] text-slate-600 leading-relaxed">
                                I confirm authorization to represent <strong>{form.brand_name || 'this brand'}</strong> for a S$600/year Featured Brand Partner commercial placement, and I agree to the{' '}
                                <Link href="/terms" className="text-teal-700 font-semibold underline hover:text-teal-900">
                                    Terms &amp; Verification Policy
                                </Link>{' '}
                                and{' '}
                                <Link href="/privacy" className="text-teal-700 font-semibold underline hover:text-teal-900">
                                    Privacy &amp; PDPA Policy
                                </Link>
                                .
                            </span>
                        </label>

                        <TurnstileWidget onToken={setTurnstileToken} />

                        <button
                            type="submit"
                            disabled={loading || !form.agree_terms}
                            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-extrabold py-3.5 px-6 rounded-2xl text-xs uppercase tracking-wider shadow-lg transition-all disabled:opacity-50"
                        >
                            {loading
                                ? 'Submitting Onboarding Request...'
                                : form.payment_method === 'invoice'
                                  ? 'Request Corporate Invoice (S$600/yr)'
                                  : 'Submit PayNow Onboarding Request (S$600/yr)'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function CheckoutClient() {
    return (
        <Suspense
            fallback={
                <div className="py-20 text-center text-slate-500 text-xs uppercase tracking-wider font-bold">
                    Loading Onboarding Portal...
                </div>
            }
        >
            <CheckoutForm />
        </Suspense>
    );
}
