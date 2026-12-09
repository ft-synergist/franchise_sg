'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';
import TurnstileWidget from '@/app/components/TurnstileWidget';

interface ResaleInquiryModalProps {
    listingId: string | number;
    title: string;
    brandName: string;
    locationRegion: string;
    askingPriceSgd: number;
}

export default function ResaleInquiryModal({
    listingId,
    title,
    brandName,
    locationRegion,
    askingPriceSgd,
}: ResaleInquiryModalProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [errorText, setErrorText] = useState('');
    const [consentAccepted, setConsentAccepted] = useState(false);
    const [turnstileToken, setTurnstileToken] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        capital: 'S$100,000 - S$250,000',
        timeline: 'Immediate (Within 1 Month)',
        notes: '',
        _hp: '',
    });

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleOpen = () => {
        setErrorText('');
        setOpen(true);
        trackEvent('resale_modal_opened', {
            listing_title: title,
            asking_price_sgd: askingPriceSgd,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorText('');

        if (!consentAccepted) {
            setErrorText('Please accept the PDPA Privacy Policy & NDA confidentiality notice before submitting.');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('/api/notify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'resale_inquiry',
                    data: {
                        ...formData,
                        listing_id: String(listingId),
                        listing_title: title,
                        brand_name: brandName,
                        location_region: locationRegion,
                        asking_price_sgd: askingPriceSgd,
                        consent_accepted: true,
                        policy_version: '2026-12-v1',
                        turnstile_token: turnstileToken,
                    },
                }),
            });

            if (!response.ok) {
                const errJson = await response.json().catch(() => ({}));
                throw new Error(
                    errJson.error || 'Unable to submit resale enquiry. Please check your connection.'
                );
            }

            trackEvent('resale_enquiry_submitted', {
                listing_title: title,
                asking_price_sgd: askingPriceSgd,
            });

            setSuccess(true);
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : 'Unable to register resale request. Please try again.';
            setErrorText(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={handleOpen}
                className="w-full mt-6 bg-teal-600 hover:bg-teal-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-sm transition-colors duration-150 cursor-pointer"
            >
                Request Financial Statements &rarr;
            </button>

            {open && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={`resale-modal-title-${listingId}`}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setOpen(false);
                    }}
                >
                    <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative text-left">
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label="Close resale enquiry modal"
                            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm flex items-center justify-center"
                        >
                            ✕
                        </button>

                        {success ? (
                            <div className="py-4 text-center space-y-4">
                                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-teal-600 text-white text-xl font-bold">
                                    ✓
                                </div>
                                <h3
                                    id={`resale-modal-title-${listingId}`}
                                    className="text-xl font-black text-slate-950"
                                >
                                    Resale Enquiry Logged
                                </h3>
                                <p className="text-xs text-slate-600 leading-relaxed">
                                    Your request for the financial pack on <strong>{title}</strong> (
                                    {locationRegion}) has been recorded under PDPA consent. We will coordinate verification and seller/broker introduction via{' '}
                                    <strong>{formData.email}</strong>.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs uppercase tracking-wider"
                                >
                                    Close Window
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                                        Resale Due Diligence Request
                                    </span>
                                    <h3
                                        id={`resale-modal-title-${listingId}`}
                                        className="text-lg font-black text-slate-950 mt-2 leading-snug"
                                    >
                                        {title}
                                    </h3>
                                    <p className="text-[11px] text-slate-500 mt-0.5">
                                        {locationRegion} &middot; Asking S${askingPriceSgd.toLocaleString()}
                                    </p>
                                </div>

                                {errorText && (
                                    <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold rounded-xl">
                                        {errorText}
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-3">
                                    <input
                                        type="text"
                                        name="_hp"
                                        value={formData._hp}
                                        onChange={handleChange}
                                        tabIndex={-1}
                                        autoComplete="off"
                                        aria-hidden="true"
                                        className="sr-only"
                                    />

                                    <div>
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                            Full Name *
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            required
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="Your full name"
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                                Email Address *
                                            </label>
                                            <input
                                                type="email"
                                                name="email"
                                                required
                                                value={formData.email}
                                                onChange={handleChange}
                                                placeholder="buyer@company.com.sg"
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                                Contact Number *
                                            </label>
                                            <input
                                                type="text"
                                                name="phone"
                                                required
                                                value={formData.phone}
                                                onChange={handleChange}
                                                placeholder="+65 9XXX XXXX"
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                                Liquid Capital
                                            </label>
                                            <select
                                                name="capital"
                                                value={formData.capital}
                                                onChange={handleChange}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                                            >
                                                <option>Under S$50,000</option>
                                                <option>S$50,000 - S$100,000</option>
                                                <option>S$100,000 - S$250,000</option>
                                                <option>S$250,000 - S$500,000</option>
                                                <option>Over S$500,000</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                                Acquisition Timeline
                                            </label>
                                            <select
                                                name="timeline"
                                                value={formData.timeline}
                                                onChange={handleChange}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
                                            >
                                                <option>Immediate (Within 1 Month)</option>
                                                <option>1 - 3 Months</option>
                                                <option>3 - 6 Months</option>
                                                <option>Flexible / Evaluating</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                            Due Diligence Notes (Optional)
                                        </label>
                                        <textarea
                                            name="notes"
                                            rows={2}
                                            value={formData.notes}
                                            onChange={handleChange}
                                            placeholder="Specify preferred viewing dates or financial metrics needed (e.g. P&L, lease expiry, staff retention)..."
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 resize-none"
                                        />
                                    </div>

                                    <label className="flex items-start gap-2 cursor-pointer pt-1">
                                        <input
                                            type="checkbox"
                                            checked={consentAccepted}
                                            onChange={(e) => setConsentAccepted(e.target.checked)}
                                            required
                                            className="mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                                        />
                                        <span className="text-[11px] text-slate-600 leading-relaxed">
                                            I agree to treat seller financial disclosures confidentially and consent to Franchise.sg sharing my enquiry with the listing representative under the{' '}
                                            <Link href="/privacy" className="text-teal-700 font-semibold underline">
                                                Privacy &amp; PDPA Policy
                                            </Link>{' '}
                                            and{' '}
                                            <Link href="/terms" className="text-teal-700 font-semibold underline">
                                                Terms of Use
                                            </Link>
                                            .
                                        </span>
                                    </label>

                                    <TurnstileWidget onToken={setTurnstileToken} />

                                    <button
                                        type="submit"
                                        disabled={loading || !consentAccepted}
                                        className="w-full bg-teal-700 hover:bg-teal-800 text-white font-extrabold py-3 px-5 rounded-xl text-xs uppercase tracking-wider transition-colors disabled:opacity-50"
                                    >
                                        {loading ? 'Submitting Request...' : 'Submit Resale Financial Request'}
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
