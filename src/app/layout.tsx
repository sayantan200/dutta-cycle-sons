import type { Metadata, Viewport } from "next";
import { Inter, Oswald } from "next/font/google";
import { getServerSession } from "next-auth";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Providers } from "@/components/Providers";
import { ThemeSync } from "@/components/ThemeToggle";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const oswald = Oswald({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });

export const metadata: Metadata = {
  title: {
    default: "Dutta Cycle & Sons",
    template: "%s · Dutta Cycle & Sons",
  },
  description: "Mountain bikes, road cycles, e-bikes, kids cycles, and rider gear. Sign in with Google to keep a list, then receive the bill when you pay.",
};

export const viewport: Viewport = {
  themeColor: "#0B0B0F",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  let cartCount = 0;
  if (session?.user?.id) {
    const rows = await prisma.cartItem.findMany({
      where: { userId: session.user.id },
      select: { qty: true },
    });
    cartCount = rows.reduce((sum, row) => sum + row.qty, 0);
  }

  return (
    <html lang="en" className={`${inter.variable} ${oswald.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col bg-obsidian font-sans text-neutral-100 antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem("dcs-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}})();`,
          }}
        />
        <ThemeSync />
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-blaze focus:px-3 focus:py-2">
          Skip to content
        </a>
        <Providers session={session}>
          <Header
            cartCount={cartCount}
            signedIn={Boolean(session?.user?.id)}
            isAdmin={session?.user?.role === "admin"}
            name={session?.user?.name}
          />
          <main id="content" className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
