"use client";
import { ProfileForm } from "@/components/profile-form";
import { useApp } from "@/components/provider";

export default function ProfilePage() {
  const { api, t, run } = useApp();
  return (
    <div className="narrow">
      <ProfileForm />
      <button className="link danger signout" onClick={() => run(() => api.signOut())}>{api.demo ? t("Salir y borrar la demo", "Leave and clear the demo") : t("Cerrar sesión", "Sign out")}</button>
    </div>
  );
}
