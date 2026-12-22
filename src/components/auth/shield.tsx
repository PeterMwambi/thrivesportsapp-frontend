"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode
} from "react";

import { useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle, ShieldAlert } from "lucide-react";
import { isAxiosError } from "axios";
import Link from "next/link";

import { getAuthenticatedUser, type AuthUser } from "@/src/lib/auth";

interface AuthGuardProps {
  children: ReactNode;
}

interface AuthUserContextType {
  user: AuthUser;
  updateAuthUser: (updates: Partial<AuthUser>) => void;
}

const AuthUserContext = createContext<AuthUserContextType | null>(null);

export function useAuthUser() {
  const context = useContext(AuthUserContext);

  return context?.user ?? null;
}

export function useUpdateAuthUser() {
  const context = useContext(AuthUserContext);

  if (!context) {
    throw new Error("useUpdateAuthUser must be used within an AuthGuard.");
  }

  return context.updateAuthUser;
}

type GuardStatus = "checking" | "allowed" | "error";

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();

  const [status, setStatus] = useState<GuardStatus>("checking");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const updateAuthUser = (updates: Partial<AuthUser>) => {
    setUser((currentUser) =>
      currentUser
        ? {
            ...currentUser,
            ...updates
          }
        : currentUser
    );
  };

  useEffect(() => {
    let active = true;

    async function verifyAccess() {
      setStatus("checking");

      try {
        const authenticatedUser = await getAuthenticatedUser();

        if (!active) return;

        if (authenticatedUser.must_change_password) {
          router.replace("/change-password");
          return;
        }

        setUser(authenticatedUser);
        setStatus("allowed");
      } catch (error) {
        if (!active) return;

        if (isAxiosError(error) && error.response?.status === 401) {
          router.replace("/login");
          return;
        }

        setStatus("error");
      }
    }

    verifyAccess();

    return () => {
      active = false;
    };
  }, [router, retryCount]);

  if (status === "checking") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary" />

        <p className="text-sm text-muted-foreground">
          Verifying your access...
        </p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-sm rounded-2xl border border-border p-8 text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-destructive/10">
            <ShieldAlert className="size-6 text-destructive" />
          </div>

          <h2 className="text-lg font-semibold text-foreground">
            Unable to verify access
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            We couldn't verify your account at the moment. Please check your
            connection and try again.
          </p>

          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="my-6 h-11 w-full rounded-xl bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
          >
            Try again
          </button>

          <div className="flex justify-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:underline"
            >
              <ArrowLeft className="size-4" />
              Back to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (status === "allowed" && user) {
    return (
      <AuthUserContext.Provider
        value={{
          user,
          updateAuthUser
        }}
      >
        {children}
      </AuthUserContext.Provider>
    );
  }

  return null;
}
