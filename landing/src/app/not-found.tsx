import Link from "next/link";
import { Home, Compass } from "lucide-react";
import { TacticalNavbar } from "@/components/tactical-navbar";
import { RhinoverTicketFooter } from "@/components/rhinover-ticket-footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fffcf6] text-[#032125] font-sans selection:bg-[#abffae] selection:text-[#032125] overflow-x-clip">
      <TacticalNavbar />

      <main className="flex flex-1 items-center justify-center px-5 pt-36 pb-24 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-xl text-center">
          <div className="relative inline-flex items-center mb-3">
            <span className="font-mono text-xs font-bold tracking-[0.16em] uppercase text-[#111827] relative z-10">
              404 ERROR &bull; PAGE NOT FOUND
            </span>
            <span className="absolute inset-x-0 h-[6px] bg-[#e5e5dc] top-1/2 -translate-y-1/2 -z-0" />
          </div>

          <h1 className="font-newsreader mt-4 text-4xl sm:text-6xl font-normal tracking-tight text-[#111827]">
            Page not found
          </h1>

          <p className="mt-4 text-base text-[#4b5563] sm:text-lg leading-relaxed">
            Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been moved, renamed, or no longer exists.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#123e34] px-8 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1b5144] hover:shadow-md hover:-translate-y-0.5"
            >
              <Home size={16} /> <span>Return home</span>
            </Link>

            <Link
              href="/custom-crm"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#cbd5c4] bg-white px-7 text-sm font-medium text-[#294838] shadow-xs transition hover:bg-[#f7f8f4]"
            >
              <Compass size={16} /> <span>Explore Custom CRM</span>
            </Link>
          </div>

          <div className="mt-12 rounded-[20px] border border-[#e5e7eb] bg-white p-6 sm:p-7 text-left shadow-xs">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#111827]">Looking for something specific?</h2>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 text-sm text-[#42584a] sm:grid-cols-2">
              <li>
                <Link href="/solutions/speed-to-lead" className="hover:text-[#103d34] hover:underline">
                  &rarr; Speed-to-Lead Solution
                </Link>
              </li>
              <li>
                <Link href="/affordable-customizable-crm" className="hover:text-[#103d34] hover:underline">
                  &rarr; Zero-Seat Pricing
                </Link>
              </li>
              <li>
                <Link href="/solutions/recruitment-crm" className="hover:text-[#103d34] hover:underline">
                  &rarr; Recruitment CRM
                </Link>
              </li>
              <li>
                <Link href="/compare/rhinover-vs-hubspot" className="hover:text-[#103d34] hover:underline">
                  &rarr; Rhinover vs HubSpot
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </main>

      <RhinoverTicketFooter />
    </div>
  );
}
