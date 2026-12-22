import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { HireGateLogo } from "@/components/brand/hiregate-logo";

export default function Footer() {
  return (
    <footer className="bg-[#0A1628] text-slate-300">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-10 pb-6 sm:px-6 md:pt-14 md:pb-8 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5 space-y-3.5">
            <Link href="/" className="inline-block">
              <HireGateLogo size="md" variant="light" />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              Campus placement management for colleges, coordinators, recruiters
              and students.
            </p>
          </div>

          {/* Jump to */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              Jump to
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="#product-tour"
                  className="transition hover:text-white"
                >
                  Inside HireGate
                </a>
              </li>
              <li>
                <a href="#faq" className="transition hover:text-white">
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="#top"
                  className="inline-flex items-center gap-1 transition hover:text-white"
                >
                  <span>Back to top</span>
                  <ArrowUp className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* Trust & Support */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              Trust &amp; Support
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/privacy" className="transition hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-white">
                  Contact &amp; Data Requests
                </Link>
              </li>
              <li>
                <Link
                  href="/request-college"
                  className="transition hover:text-white"
                >
                  Request College Workspace
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-xs text-slate-400">
          © 2026 HireGate
        </div>
      </div>
    </footer>
  );
}
