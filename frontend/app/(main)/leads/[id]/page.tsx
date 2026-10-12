import { Suspense } from "react";
import { LeadDetail } from "@/containers/leads/detail/lead-detail";
import { Spinner } from "@/components/ui/spinner";

export default function LeadDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full h-96 flex items-center justify-center">
          <Spinner />
        </div>
      }
    >
      <LeadDetail />
    </Suspense>
  );
}
