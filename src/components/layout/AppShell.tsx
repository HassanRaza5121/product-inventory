import { Link, Outlet } from "react-router"; // DAY 6 RECAP: a layout route draws its children in <Outlet />
import Icon from "../ui/Icon";

function AppShell() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Keyboard users can jump past the header. Visible only when focused. */}
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:shadow-md">
        Skip to content
      </a>

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <span className="flex size-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Icon name="package" />
          </span>
          <Link to="/" className="text-lg font-semibold">Inventory</Link>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p role="note" className="mb-6 rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
          For Now the API is read-only. You can add products locally, but they won't be saved on the server.
        </p>
        <Outlet />
      </main>
    </div>
  );
}

export default AppShell;