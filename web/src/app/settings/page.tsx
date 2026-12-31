import { ProtectedRoute } from "@/components/ProtectedRoute";
import { SettingsPage } from "@/components/pages/SettingsPage";

export const metadata = {
  title: "Settings",
};

export default function Settings() {
  return (
    <ProtectedRoute>
      <SettingsPage />
    </ProtectedRoute>
  );
}
