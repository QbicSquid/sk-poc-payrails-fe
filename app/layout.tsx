import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Analytics Frontend",
  description: "Payments and Admin",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div
            style={{
              minHeight: "100vh",
              background:
                "linear-gradient(135deg, #0f172a 0%, #111827 35%, #0b1224 100%)",
              color: "white",
              padding: "32px",
            }}
          >
            <div
              style={{
                maxWidth: "1200px",
                margin: "0 auto",
                background: "#0b1224",
                borderRadius: "16px",
                boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              {children}
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
