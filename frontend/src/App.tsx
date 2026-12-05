import AppRoutes from "./routes/AppRoutes";
import { useTheme } from "./context/ThemeContext";
import { ErrorBoundary } from "./components/atoms/ErrorBoundary/ErrorBoundary";

import {
  ToastContainer,
} from "react-toastify";

import "react-toastify/dist/ReactToastify.css";

function App() {
  const { theme } = useTheme();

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