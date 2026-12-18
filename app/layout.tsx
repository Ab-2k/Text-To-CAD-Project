import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Text to CAD — 3D CAD Generator",
  description: "Generate 3D CAD solid models from natural language text prompts.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-gray-950 text-gray-100 font-sans">
        {children}
      </body>
    </html>
  );
}
