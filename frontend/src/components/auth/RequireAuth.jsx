import { Navigate } from "react-router-dom";

// Renvoie vers /login si l'utilisateur n'a pas de jeton
export default function RequireAuth({ children }) {
  return localStorage.getItem("token") ? children : <Navigate to="/login" replace />;
}
