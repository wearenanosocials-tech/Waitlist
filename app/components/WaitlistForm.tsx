'use client';

import { useState } from 'react';

export default function WaitlistForm() {
    const [email, setEmail] = useState('');
    const [whatsappNumber, setWhatsappNumber] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage('');

        try {
            const response = await fetch('/api/waitlist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, whatsappNumber }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage(data.message || "Thanks for joining! We'll be in touch soon.");
                setEmail('');
                setWhatsappNumber('');
            } else {
                setMessage(data.error || 'Something went wrong. Please try again.');
            }
        } catch (error) {
            setMessage('Network error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section className="waitlist-black" id="signup">
            <div className="container-wide">
                <div className="waitlist-content-centered">
                    <h2 className="waitlist-title-white">Be early.</h2>
                    <p className="waitlist-subtitle-white">Join the waitlist and get notified when we launch.</p>

                    <form className="waitlist-form-modern" onSubmit={handleSubmit}>
                        <div className="form-group-inline">
                            <input
                                type="email"
                                placeholder="your@email.com"
                                required
                                className="form-input-white"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isLoading}
                            />
                            <input
                                type="tel"
                                placeholder="WhatsApp number"
                                required
                                className="form-input-white"
                                value={whatsappNumber}
                                onChange={(e) => setWhatsappNumber(e.target.value)}
                                disabled={isLoading}
                            />
                            <button type="submit" className="form-button-yellow" disabled={isLoading}>
                                <span>{isLoading ? 'Submitting...' : 'Get early access'}</span>
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                                        strokeLinejoin="round" />
                                </svg>
                            </button>
                        </div>
                        {message && (
                            <p className={`form-message-white ${message.includes('Thanks') ? 'success' : 'error'}`}>
                                {message}
                            </p>
                        )}
                    </form>

                    <p className="waitlist-note-white">Early access. No noise.</p>
                </div>
            </div>
        </section>
    );
}
