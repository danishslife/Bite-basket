import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ProfilePage } from "@/components/pages/ProfilePage";

export const metadata = {
  title: "Profile",
};

export default function Profile() {
  return (
    <ProtectedRoute>
      <ProfilePage />
    </ProtectedRoute>
  );
}