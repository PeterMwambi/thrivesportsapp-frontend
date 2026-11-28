import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/app/client/reset-password";

export const metadata: Metadata = {
  title: "Reset Password"
};

interface ResetPasswordPageProps {
  searchParams: Promise<{
    token?: string;
    email?: string;
  }>;
}

function ResetPasswordFallback() {
  return (
    <div className="w-full space-y-5">
      <div className="mx-auto h-7 w-48 animate-pulse rounded-md bg-muted" />
      <div className="h-12 w-full animate-pulse rounded-xl bg-muted" />
      <div className="h-12 w-full animate-pulse rounded-xl bg-muted" />
      <div className="h-14 w-full animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

async function ResetPasswordContent({ searchParams }: ResetPasswordPageProps) {
  const { token, email } = await searchParams;

  const hasValidParameters = Boolean(token && email);

  if (!hasValidParameters) {
    return (
      <div className="space-y-4 text-center">
        <h2 className="text-xl font-bold text-foreground">
          Invalid password reset link
        </h2>

        <p className="text-sm leading-6 text-muted-foreground">
          This password reset link is invalid or incomplete. Please request a
          new password reset link.
        </p>

        <a
          href="/forgot-password"
          className="inline-flex font-semibold text-primary hover:underline"
        >
          Request a new link
        </a>
      </div>
    );
  }

  return <ResetPasswordForm email={email!} token={token!} />;
}

export default function ResetPasswordPage({
  searchParams
}: ResetPasswordPageProps) {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}
