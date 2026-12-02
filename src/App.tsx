import { Route, Routes } from "react-router";
import AppShell from "./components/layout/AppShell";
import NotFoundPage from "./pages/NotFoundPage";
import ProductsPage from "./pages/ProductsPage";

function App() {
  return (
    <Routes>
      {/* DAY 6 RECAP: a layout route. AppShell has no path; its children render inside its <Outlet /> */}
      <Route element={<AppShell />}>
        <Route index element={<ProductsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;