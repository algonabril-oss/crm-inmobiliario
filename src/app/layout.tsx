import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "CRM Inmobiliario",
    description: "Gestión de leads y clientes inmobiliarios",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="es">
            <body>{children}</body>
        </html>
    );
}
