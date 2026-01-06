'use client';

import Image from "next/image";

export default function Hero() {
    const scrollToForm = () => {
        const element = document.getElementById('signup');
        element?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section className="hero-yellow">
            <div className="container-wide">
                <div className="hero-bg-logo">
                    <Image src="/logo-bg.png" alt="" width={800} height={800} />
                </div>
                <div className="hero-content-main">
                    <h1 className="hero-title-large">
                        The best ideas <br />don't wait.
                    </h1>
                    <p className="hero-subtitle-large">
                        Almost there, we're 80% done breaking social advertising: the future of creator-powered results,
                        where performance finally pays.
                    </p>
                    <div className="hero-cta-group">
                        <button className="cta-button-black" onClick={scrollToForm}>
                            <span>Get early access</span>
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                                    strokeLinejoin="round" />
                            </svg>
                        </button>
                    </div>
                </div>
                <div className="ribbon-accent ribbon-1">Nano</div>
                <div className="ribbon-accent ribbon-2">Breaking Social Advertising</div>
            </div>
        </section>
    );
}
