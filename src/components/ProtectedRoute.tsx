"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/authContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export default function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { user, userData, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/"); // Redirect to home if not logged in
      } else if (requireAdmin && userData?.role !== "admin") {
        router.push("/"); // Redirect if not admin
      }
    }
  }, [user, userData, loading, requireAdmin, router]);

  if (loading) {
    return <div className="container" style={{ padding: "4rem 2rem", textAlign: "center" }}>Cargando...</div>;
  }

  if (!user || (requireAdmin && userData?.role !== "admin")) {
    return null;
  }

  return <>{children}</>;
}
