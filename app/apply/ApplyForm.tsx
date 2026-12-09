'use client';

import { useState } from 'react';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';
import TurnstileWidget from '@/app/components/TurnstileWidget';

export default function ApplyForm() {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [errorText, setErrorText] = useState('');
    const [consentAccepted, setConsentAccepted] = useState(false);
    const [turnstileToken, setTurnstileToken] = useState('');

    const [formData, setFormData] = useState({
        brand_name: '',
        uen: '',
        category: 'Food & Beverage',
        brand_origin: 'Singapore',
        established_year: '',
        current_outlets: '',
        min_capital: '',
        franchise_fee: '',
        royalty_structure: '',
        projected_breakeven: '',
        projected_payback: '',
        projected_roi: '',
        brand_summary: '',
        contact_name: '',
        contact_email: '',
        _hp: '',
    });

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorText('');

        if (!consentAccepted) {
            setErrorText('Please accept the PDPA Privacy Policy and Terms & Verification Policy before submitting.');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('/api/notify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'franchisor_application',
                    data: {
                        ...formData,
                        consent_accepted: true,
                        policy_version: '2026-12-v1',
                        turnstile_token: turnstileToken,
                    },
                }),
            });

            if (!response.ok) {
                const errJson = await response.json().catch(() => ({}));
                throw new Error(
                    errJson.error || 'Transmission exception encountered. Please review network status.'
                );
            }

            trackEvent('franchisor_application_submitted', {
                category: formData.category,
                brand_origin: formData.brand_origin,
            });

            setSuccess(true);
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : 'Transmission exception encountered. Please review network connection.';
            console.error('Franchisor Registry Failure:', err);
            setErrorText(message);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="w-full bg-teal-50 border border-teal-200 rounded-3xl p-8 text-center space-y-4 max-w-2xl mx-auto">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-teal-600 text-white text-xl font-bold">
                    ✓
                </div>
                <div>
                    <h2 className="text-xl font-black text-slate-950 uppercase tracking-wide">
                        Brand Registry Received
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed mt-2 max-w-md mx-auto">
                        Commercial profiling for <strong>{formData.brand_name}</strong> has been logged for editorial verification review. Confirmation updates will be coordinated via{' '}
                        <strong>{formData.contact_email}</strong>.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm max-w-4xl mx-auto text-left">
            <div className="border-b border-slate-100 pb-5 mb-6">
                <h1 className="text-2xl font-black text-slate-950 tracking-tight uppercase">
                    Franchisor Listing Onboarding
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                    Provide unified configuration values to submit your brand profile for independent verification and directory publication.
                </p>
            </div>

            {errorText && (
                <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl mb-6">
                    {errorText}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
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

                {/* Section 1: Core Institutional Parameters */}
                <div className="space-y-4">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">
                        1. Brand Identity &amp; Parameters
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Brand Name
                            </label>
                            <input
                                type="text"
                                name="brand_name"
                                required
                                value={formData.brand_name}
                                onChange={handleChange}
                                placeholder="e.g. Pawa Bakery"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Singapore UEN
                            </label>
                            <input
                                type="text"
                                name="uen"
                                required
                                value={formData.uen}
                                onChange={handleChange}
                                placeholder="e.g. 202612345N"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Industry Category
                            </label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-700 font-medium transition-all"
                            >
                                <option>Food &amp; Beverage</option>
                                <option>Retail &amp; Consumer Goods</option>
                                <option>Fitness &amp; Wellness</option>
                                <option>Education &amp; Enrichment</option>
                                <option>Services &amp; Logistics</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Brand Origin
                            </label>
                            <input
                                type="text"
                                name="brand_origin"
                                required
                                value={formData.brand_origin}
                                onChange={handleChange}
                                placeholder="e.g. Singapore"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Established Year
                            </label>
                            <input
                                type="number"
                                name="established_year"
                                required
                                value={formData.established_year}
                                onChange={handleChange}
                                placeholder="e.g. 2024"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Active System Outlets
                            </label>
                            <input
                                type="number"
                                name="current_outlets"
                                required
                                value={formData.current_outlets}
                                onChange={handleChange}
                                placeholder="e.g. 5"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Section 2: Capital Deployment Matrices */}
                <div className="space-y-4 pt-2">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">
                        2. Commercial &amp; Capital Allocation Parameters
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Min Capital Required (SGD)
                            </label>
                            <input
                                type="number"
                                name="min_capital"
                                required
                                value={formData.min_capital}
                                onChange={handleChange}
                                placeholder="e.g. 95000"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Initial Franchise Fee (SGD)
                            </label>
                            <input
                                type="number"
                                name="franchise_fee"
                                required
                                value={formData.franchise_fee}
                                onChange={handleChange}
                                placeholder="e.g. 25000"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Ongoing Royalty Structure
                            </label>
                            <input
                                type="text"
                                name="royalty_structure"
                                required
                                value={formData.royalty_structure}
                                onChange={handleChange}
                                placeholder="e.g. 5% Gross Sales"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Section 3: Performance & ROI Projections */}
                <div className="space-y-4 pt-2">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">
                        3. Projections &amp; Market Summaries
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Projected Breakeven
                            </label>
                            <input
                                type="text"
                                name="projected_breakeven"
                                required
                                value={formData.projected_breakeven}
                                onChange={handleChange}
                                placeholder="e.g. 6 - 9 Months"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Projected Payback Period
                            </label>
                            <input
                                type="text"
                                name="projected_payback"
                                required
                                value={formData.projected_payback}
                                onChange={handleChange}
                                placeholder="e.g. 18 - 24 Months"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Estimated Return Matrix (ROI)
                            </label>
                            <input
                                type="text"
                                name="projected_roi"
                                required
                                value={formData.projected_roi}
                                onChange={handleChange}
                                placeholder="e.g. 25% - 30% Annually"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                            Market Overview / Brand Summary
                        </label>
                        <textarea
                            name="brand_summary"
                            required
                            rows={3}
                            value={formData.brand_summary}
                            onChange={handleChange}
                            placeholder="Artisanal bakery concept focusing on high-margin, trending local pastries combined with advanced centralized supply chain infrastructure..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all resize-none leading-relaxed"
                        />
                    </div>
                </div>

                {/* Section 4: Officer Authentication Details */}
                <div className="space-y-4 pt-2 border-t border-slate-100">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">
                        4. Authorized Representative Contact
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Contact Full Name
                            </label>
                            <input
                                type="text"
                                name="contact_name"
                                required
                                value={formData.contact_name}
                                onChange={handleChange}
                                placeholder="e.g. Authorized Director Name"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                Official Corporate Email
                            </label>
                            <input
                                type="email"
                                name="contact_email"
                                required
                                value={formData.contact_email}
                                onChange={handleChange}
                                placeholder="bd@yourbrand.com.sg"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-slate-800 font-medium transition-all"
                            />
                        </div>
                    </div>
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                    <input
                        type="checkbox"
                        checked={consentAccepted}
                        onChange={(e) => setConsentAccepted(e.target.checked)}
                        required
                        className="mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-[11px] text-slate-600 leading-relaxed">
                        I confirm I am an authorized representative of this brand, accept the{' '}
                        <Link href="/terms" className="text-teal-700 font-semibold underline hover:text-teal-900">
                            Terms &amp; Verification Policy
                        </Link>{' '}
                        (including independent verification review), and consent under the{' '}
                        <Link href="/privacy" className="text-teal-700 font-semibold underline hover:text-teal-900">
                            Privacy &amp; PDPA Policy
                        </Link>
                        .
                    </span>
                </label>

                <TurnstileWidget onToken={setTurnstileToken} />

                <div className="flex justify-end pt-2">
                    <button
                        type="submit"
                        disabled={loading || !consentAccepted}
                        className="w-full sm:w-auto bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-8 rounded-xl text-xs uppercase tracking-wider shadow-sm transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Processing Brand Registry...' : 'Submit Official Franchise Listing'}
                    </button>
                </div>
            </form>
        </div>
    );
}
