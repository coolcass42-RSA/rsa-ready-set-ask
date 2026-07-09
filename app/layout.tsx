import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "RSA – Ready. Set. Ask.",
  description: "A calm check-in that helps students slow down and choose the next step."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">{children}</div>
      </body>
    </html>
  );
}
