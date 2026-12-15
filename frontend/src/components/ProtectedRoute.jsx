import { Outlet } from "react-router-dom";
import { useAuth, useClerk } from "@clerk/react";
import { Navigate } from "react-router-dom";
export default function Layout() {
  const { isLoaded, isSignedIn } = useAuth();
  const { openSignIn, openSignUp } = useClerk();

  if (!isLoaded) return;

  return isSignedIn ? (
    <main>
      <Outlet />
    </main>
  ) : (
    <Navigate to={"/"} />
  );
}
