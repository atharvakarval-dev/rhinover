import { Suspense } from "react";
import { LeadsContainer } from "@/containers/leads/leads";
import { Spinner } from "@/components/ui/spinner";

export default function LeadsPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full h-96 flex items-center justify-center">
          <Spinner />
        </div>
      }
    >
      <LeadsContainer />
    </Suspense>
  );
}
