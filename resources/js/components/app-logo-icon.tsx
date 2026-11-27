import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
            <rect width="48" height="48" rx="12" fill="#0F172A" />
            <path
                d="M11 24h13m0 0 12-12m-12 12 12 12"
                stroke="#5EEAD4"
                strokeWidth="3"
                strokeLinecap="round"
            />
            <circle cx="11" cy="24" r="4" fill="white" />
            <circle
                cx="24"
                cy="24"
                r="5"
                fill="#0D9488"
                stroke="#CCFBF1"
                strokeWidth="1.5"
            />
            <circle cx="36" cy="12" r="4" fill="#818CF8" />
            <circle cx="36" cy="36" r="4" fill="#818CF8" />
        </svg>
    );
}
