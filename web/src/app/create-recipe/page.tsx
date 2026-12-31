import { ProtectedRoute } from "@/components/ProtectedRoute";
import { CreateRecipePage } from "@/components/pages/CreateRecipePage";

export const metadata = {
  title: "Create Recipe",
};

export default function CreateRecipe() {
  return (
    <ProtectedRoute>
      <CreateRecipePage />
    </ProtectedRoute>
  );
}