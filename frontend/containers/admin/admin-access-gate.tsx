"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { checkAdminAccessService } from "@/services/admin/admin-service";
import { ROUTES } from "@/constants/routes";

type AccessState = "checking" | "allowed" | "denied";

export function AdminAccessGate({ children }: { children: ReactNode }) {
  const [access, setAccess] = useState<AccessState>("checking");

  useEffect(() => {
    let isCurrent = true;

    checkAdminAccessService()
      .then(({ canAccessAdmin }) => {
        if (isCurrent) setAccess(canAccessAdmin ? "allowed" : "denied");
      })
      .catch(() => {
        if (isCurrent) setAccess("denied");
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  if (access === "allowed") return children;

  return (
    <section
      className="mx-auto flex min-h-[50vh] max-w-xl flex-col items-center justify-center text-center"
      aria-live="polite"
    >
      <div className="rounded-full border border-charcoal-100 bg-white p-3 text-spruce-800">
        <span className="text-xl" aria-hidden="true">🔒</span>
      </div>
      <h1 className="mt-5 text-2xl font-semibold text-spruce-950">
        {access === "checking" ? "Checking access" : "Platform admin access required"}
      </h1>
      <p className="mt-2 text-sm text-charcoal-600">
        {access === "checking"
          ? "Verifying your platform administrator permissions…"
          : "This console is limited to designated platform administrators."}
      </p>
      {access === "denied" && (
        <Link
          href={ROUTES.DASHBOARD.url}
          className="mt-6 rounded-md bg-spruce-900 px-4 py-2 text-sm font-medium text-white hover:bg-spruce-800"
        >
          Return to dashboard
        </Link>
      )}
    </section>
  );
}
