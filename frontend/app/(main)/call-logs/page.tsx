import { Suspense } from "react";
import { CallLogsContainer } from "@/containers/call-logs/call-logs";
import { Spinner } from "@/components/ui/spinner";

export default function CallLogsPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full h-96 flex items-center justify-center">
          <Spinner />
        </div>
      }
    >
      <CallLogsContainer />
    </Suspense>
  );
}
