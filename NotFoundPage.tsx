import { Link } from "react-router";
import { Button } from "./button";
import { MapPin } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
          <MapPin className="w-12 h-12 text-primary" />
        </div>
        <h1 className="text-4xl font-bold mb-4">404</h1>
        <h2 className="text-2xl font-semibold mb-2">Page Not Found</h2>
        <p className="text-muted-foreground mb-8">
          Looks like you've taken a wrong turn. The page you're looking for doesn't exist.
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/">
            <Button variant="outline">Go Home</Button>
          </Link>
          <Link to="/dashboard">
            <Button>Find Parking</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
