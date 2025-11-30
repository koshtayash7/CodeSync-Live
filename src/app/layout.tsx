import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CodeSync Live - Real-Time Collaborative Code Execution",
  description: "Zero-setup platform for real-time collaborative coding, execution, and debugging with AI assistance",
  keywords: "collaborative coding, pair programming, code execution, AI assistant, real-time collaboration",
  authors: [{ name: "CodeSync Team" }],
  openGraph: {
    title: "CodeSync Live",
    description: "Real-Time Collaborative Code Execution Platform",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
