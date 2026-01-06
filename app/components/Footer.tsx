export default function Footer() {
    return (
        <footer className="footer-black">
            <div className="container-wide">
                <div className="footer-content-flex">
                    <div className="footer-brand-section">
                        <div className="footer-logo-text">Nano</div>
                        <p className="footer-copyright-text">© 2026 Nano. All rights reserved.</p>
                    </div>
                    <div className="footer-links-section">
                        <a href="#about" className="footer-link">About</a>
                        <a href="#contact" className="footer-link">Contact</a>
                        <a href="#privacy" className="footer-link">Privacy</a>
                    </div>
                    <div className="footer-social-section">
                        <a href="https://www.tiktok.com/@nano.socials" target="_blank" rel="noopener noreferrer" aria-label="TikTok"
                            className="social-link-footer">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"></path>
                            </svg>
                        </a>
                        <a href="https://www.instagram.com/nano.socials/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                            className="social-link-footer">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                strokeWidth="2">
                                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                            </svg>
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
