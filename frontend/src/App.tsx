import AppRoutes from "./routes/AppRoutes";
import { useTheme } from "./context/ThemeContext";
import { ErrorBoundary } from "./components/atoms/ErrorBoundary/ErrorBoundary";
import { useScrollbarReveal } from "./hooks/useScrollbarReveal";

import {
  ToastContainer,
} from "react-toastify";

import "react-toastify/dist/ReactToastify.css";
import "./styles/toast.css";

function App() {
  const { theme } = useTheme();
  useScrollbarReveal();

  return (
    <ErrorBoundary>
      <AppRoutes />

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme={theme}
        limit={3}
        stacked
      />
    </ErrorBoundary>
  );
}

export default App;