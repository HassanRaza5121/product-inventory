import { Link } from "react-router";
import { buttonStyles } from "../components/ui/buttonStyles";
import { usePageTitle } from "../hooks/usePageTitle";

function NotFoundPage() {
  usePageTitle("Page not found");
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <p className="text-6xl font-bold tracking-tight text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">The page you are looking for does not exist.</p>
      <Link to="/" className={`${buttonStyles("primary")} mt-6`}>Back to products</Link>
    </div>
  );
}

export default NotFoundPage;