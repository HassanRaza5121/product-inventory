import { useLocation, useNavigate } from "react-router";

// "Back" that never leaves your site: if this was the first page opened, go to a fallback instead.
export function useGoBack(fallback: string): () => void {
  const navigate = useNavigate();
  const location = useLocation();
  return () => {
    if (location.key !== "default") navigate(-1);
    else navigate(fallback);
  };
}