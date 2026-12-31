import { Suspense } from "react";
import { HomeDiscover } from "@/components/pages/HomeDiscover";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center text-neutral-600">
          Loading...
        </div>
      }
    >
      <HomeDiscover />
    </Suspense>
  );
}