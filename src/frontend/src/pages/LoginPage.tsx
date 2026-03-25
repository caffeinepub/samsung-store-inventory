import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.11 0.028 240), oklch(0.13 0.03 235))",
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl p-10 flex flex-col items-center gap-8"
        style={{
          background: "oklch(0.17 0.03 240)",
          border: "1px solid oklch(0.26 0.04 240)",
          boxShadow: "0 24px 64px rgba(0,0,0,0.5)",
        }}
      >
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-black text-white shadow-glow"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.52 0.22 263), oklch(0.35 0.2 263))",
            }}
          >
            S
          </div>
          <div className="text-center">
            <h1
              className="text-2xl font-bold tracking-widest uppercase"
              style={{ color: "oklch(0.52 0.22 263)" }}
            >
              SAMSUNG
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Store Inventory Management
            </p>
          </div>
        </div>

        {/* Welcome text */}
        <div className="text-center space-y-2">
          <h2 className="text-xl font-semibold text-foreground">
            Welcome Back
          </h2>
          <p className="text-sm text-muted-foreground">
            Sign in with Internet Identity to access your inventory dashboard.
          </p>
        </div>

        {/* Login button */}
        <Button
          onClick={login}
          disabled={isLoggingIn}
          className="w-full h-12 text-base font-semibold rounded-xl shadow-glow transition-all hover:opacity-90"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.52 0.22 263), oklch(0.42 0.22 263))",
            color: "white",
          }}
          data-ocid="login.primary_button"
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Signing in...
            </>
          ) : (
            "Sign In with Internet Identity"
          )}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          Secure, decentralized authentication powered by the Internet Computer.
        </p>
      </div>
    </div>
  );
}
