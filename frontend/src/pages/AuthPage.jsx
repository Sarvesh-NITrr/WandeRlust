import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SignIn, SignUp } from "@clerk/react";

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState(
    searchParams.get("mode") === "sign-up" ? "sign-up" : "sign-in",
  );

  const isSignIn = mode === "sign-in";

  // Hide Clerk's own footer link so only our toggle shows
  const appearance = {
    elements: { footerAction: { display: "none" } },
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
      }}
    >
      {isSignIn ? (
        <SignIn
          routing="virtual"
          appearance={appearance}
          fallbackRedirectUrl="/"
        />
      ) : (
        <SignUp
          routing="virtual"
          appearance={appearance}
          fallbackRedirectUrl="/"
        />
      )}

      <p>
        {isSignIn ? "Don't have an account? " : "Already have an account? "}
        <button
          onClick={() => setMode(isSignIn ? "sign-up" : "sign-in")}
          style={{
            background: "none",
            border: "none",
            color: "#6c47ff",
            cursor: "pointer",
            fontWeight: 600,
            padding: 0,
          }}
        >
          {isSignIn ? "Sign up" : "Sign in"}
        </button>
      </p>
    </div>
  );
}
