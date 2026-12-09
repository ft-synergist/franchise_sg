import Link from 'next/link';
import CheckoutClient from './CheckoutClient';

const PARTNER_EMAIL = process.env.NEXT_PUBLIC_PARTNER_EMAIL || 'fredtan@ftsynergist.com';

export const metadata = {
    title: 'Featured Brand Partner Onboarding | Franchise.sg',
    description:
        'Apply for a Featured Brand Partner placement on Franchise.sg via Corporate Tax Invoice or PayNow verification.',
    alternates: {
        canonical: 'https://www.franchise.sg/checkout',
    },
    robots: {
        index: false,
        follow: false,
    },
};

export default function CheckoutPage() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans w-full text-left">
            <header className="bg-slate-950 border-b border-slate-800 text-white py-6 px-4 sm:px-8">
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <span className="font-extrabold text-white text-xl tracking-tight">Franchise.sg</span>
                        <span className="bg-teal-500/20 border border-teal-500/30 text-teal-300 text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full">
                            Partner Onboarding
                        </span>
                    </Link>
                    <div className="text-xs text-slate-400 hidden sm:block">
                        Need help? Contact{' '}
                        <a
                            href={`mailto:${PARTNER_EMAIL}`}
                            className="text-teal-400 font-semibold hover:underline"
                        >
                            {PARTNER_EMAIL}
                        </a>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
                <CheckoutClient />
            </main>
        </div>
    );
}
