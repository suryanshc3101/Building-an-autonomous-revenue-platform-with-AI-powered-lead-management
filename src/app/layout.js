import "./globals.css";

export const metadata = {
  title: "Autonex — Autonomous Revenue Intelligence",
  description:
    "AI-powered B2B revenue intelligence platform with autonomous lead management, enrichment, and outreach.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-bg text-text min-h-screen">{children}</body>
    </html>
  );
}
