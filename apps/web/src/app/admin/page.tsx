import { redirect } from "next/navigation";
import { ROUTES } from "@/constants";

// TODO: reemplazar por la vista de Resumen cuando se implemente el dashboard principal.
export default function AdminPage() {
  redirect(ROUTES.adminUsers);
}
