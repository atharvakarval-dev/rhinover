import Playground from "@/containers/plyaground/playground";
import { Suspense } from "react";

export default function Home() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div className="min-h-screen">
        <Playground></Playground>
      </div>
    </Suspense>
  );
}
