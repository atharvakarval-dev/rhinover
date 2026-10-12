import Link from "next/link";
import { Home, Compass } from "lucide-react";
import { Navbar, Footer } from "@/components/layout-components";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fffcf6] text-[#17372d]">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-5 py-24 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#d6ded5] bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#315c42]">
            404 Error
          </p>

          <h1 className="mt-6 text-4xl font-medium tracking-tight text-[#0b363b] sm:text-5xl">
            Page not found
          </h1>

          <p className="mt-4 text-base text-[#5c6c5e] sm:text-lg">
            Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been moved, renamed, or no longer exists.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#123e34] px-6 text-sm font-semibold text-white transition hover:bg-[#1b5144]"
            >
              <Home size={16} /> Return home
            </Link>

            <Link
              href="/custom-crm"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#b8c2b4] bg-white px-6 text-sm font-medium text-[#284639] transition hover:bg-[#f4f7f2]"
            >
              <Compass size={16} /> Explore Custom CRM
            </Link>
          </div>

          <div className="mt-12 rounded-xl border border-[#e2e7df] bg-white p-6 text-left">
            <h2 className="text-sm font-semibold text-[#12342b]">Looking for something specific?</h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-[#42584a] sm:grid-cols-2">
              <li>
                <Link href="/solutions/recruitment-crm" className="hover:text-[#123e34] hover:underline">
                  → Recruitment CRM
                </Link>
              </li>
              <li>
                <Link href="/compare/rhinover-vs-hubspot" className="hover:text-[#123e34] hover:underline">
                  → Rhinover vs HubSpot
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#123e34] hover:underline">
                  → About Rhinover
                </Link>
              </li>
              <li>
                <Link href="/#faqs" className="hover:text-[#123e34] hover:underline">
                  → Frequently Asked Questions
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
