import { Navigate } from "react-router";
import { useApp } from "./AppContext";
import { Loader2 } from "lucide-react";

export function OperatorRoute({ children }: { children: React.ReactNode }) {
  const { user, authLoading } = useApp();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-muted-foreground">Loading operator portal...</p>
        </div>
      </div>
    );
  }

  // Allow if authenticated as OPERATOR, OR in demo mode (no real auth)
  // For demo: if user is null but we flag demo, allow through — handled via sessionStorage
  const isDemoOperator = sessionStorage.getItem("operatorDemo") === "true";

  if (!isDemoOperator && (!user || user.role !== "OPERATOR")) {
    return <Navigate to="/operator/login" replace />;
  }

  return <>{children}</>;
}
