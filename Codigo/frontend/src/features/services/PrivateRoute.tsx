import { Navigate, Outlet } from "react-router-dom";

function PrivateRoute() {
  const token = localStorage.getItem("token"); // ou do seu contexto/store

  return token ? <Outlet /> : <Navigate to="/login" replace />;
}

export default PrivateRoute;