import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Nano – The best ideas don't wait",
    description: "Almost there. We're 80% done breaking social advertising. Join the Nano waitlist for early access.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
