"use client";

import React, { Suspense } from "react";
import { useParams } from "next/navigation";
import { AgentStudio } from "@/components/agent-builder/agent-studio";
import { Loader2 } from "lucide-react";

function AgentStudioWrapper() {
  const params = useParams();
  const id = params?.id as string;

  if (!id) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return <AgentStudio agentId={id} />;
}

export default function AgentStudioDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      }
    >
      <AgentStudioWrapper />
    </Suspense>
  );
}
