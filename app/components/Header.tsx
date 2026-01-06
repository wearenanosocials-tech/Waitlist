'use client';

import Image from "next/image";

export default function Header() {
    const scrollToForm = () => {
        const element = document.getElementById('signup');
        element?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <header className="header">
            <div className="container-wide">
                <div className="header-content">
                    <div className="logo-wrapper">
                        <Image src="/logo.png" alt="Nano" className="logo-large" width={160} height={60} />
                    </div>
                    <nav className="nav-links">
                        <button className="header-cta" onClick={scrollToForm}>Get Early Access</button>
                    </nav>
                </div>
            </div>
        </header>
    );
}
