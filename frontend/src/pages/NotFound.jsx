import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <div className="font-mono text-xs tracking-[0.2em] uppercase text-muted-foreground">404</div>
        <h1 className="font-display text-5xl tracking-tighter font-medium mt-3">Page not found</h1>
        <p className="text-muted-foreground mt-3 max-w-md">The page you're looking for doesn't exist or has been moved.</p>
        <Button asChild className="mt-8" data-testid="notfound-home">
          <Link to="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}
