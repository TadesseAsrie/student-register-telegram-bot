import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider, AppContext } from "./context/AppContext";
import { useContext } from "react";

import AdminLayout from "./layouts/AdminLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Departments from "./pages/Departments";
import Reports from "./pages/Reports";
import NotFound from "./pages/NotFound";

const ProtectedContainer = ({ children }) => {
  const { token } = useContext(AppContext);
  return token ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <ProtectedContainer>
                <AdminLayout />
              </ProtectedContainer>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="departments" element={<Departments />} />
            <Route path="reports" element={<Reports />} />
            <Route path="profile" element={<Dashboard />} />{" "}
            {/* Aliased for fallback uniformity */}
            <Route path="settings" element={<Dashboard />} />{" "}
            {/* Aliased for fallback uniformity */}
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
