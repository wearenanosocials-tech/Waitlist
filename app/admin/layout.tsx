import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Admin Dashboard - Nano Waitlist",
    description: "View and manage waitlist entries",
};

export default function AdminLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return children;
}
