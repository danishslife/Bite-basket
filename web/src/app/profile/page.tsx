import { Suspense } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ProfilePage } from "@/components/pages/ProfilePage";

export const metadata = {
  title: "Profile",
};

export default function Profile() {
  return (
    <ProtectedRoute>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-primary text-lg text-white">
            Loading...
          </div>
        }
      >
        <ProfilePage />
      </Suspense>
    </ProtectedRoute>
  );
}