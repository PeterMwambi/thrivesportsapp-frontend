"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";

import { Form } from "@/src/components/form";
import { resetPasswordFields } from "./inputs";
import { resetPasswordSchema, type ResetPasswordFormOutput } from "./schema";
import { resetPasswordRequest } from "./request";
import type { SubmitResults } from "@/src/types/form";

interface ResetPasswordFormProps {
  email: string;
  token: string;
}

export function ResetPasswordForm({ email, token }: ResetPasswordFormProps) {
  const router = useRouter();

  const [serverError, setServerError] = useState("");

  async function handleResetPassword(
    values: ResetPasswordFormOutput
  ): Promise<SubmitResults> {
    setServerError("");

    try {
      await resetPasswordRequest(values);

      router.replace("/login");

      return {
        success: true,
        message: "Password reset successful. You can now log in."
      };
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to reset your password. Please try again.";

      setServerError(message);

      return {
        success: false,
        message
      };
    }
  }

  return (
    <div className="w-full">
      <div className="mb-7">
        <h2 className="text-center text-2xl font-bold tracking-tight text-foreground">
          Reset Password
        </h2>
      </div>

      {serverError && (
        <div
          role="alert"
          aria-live="assertive"
          className="my-3 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {serverError}
        </div>
      )}

      <Form<typeof resetPasswordSchema>
        schema={resetPasswordSchema}
        fields={resetPasswordFields}
        defaultValues={{
          email,
          token,
          new_password: "",
          new_password_confirmation: ""
        }}
        onSubmit={handleResetPassword}
        mode="onTouched"
        reValidateMode="onChange"
        submitLabel={
          <>
            Reset password
            <ArrowRight className="size-5" />
          </>
        }
        submittingLabel={
          <>
            <LoaderCircle className="size-5 animate-spin" />
            Resetting password...
          </>
        }
        submitButtonClassName="h-14 w-full rounded-xl text-base !text-white"
        className="w-full gap-5"
      >
        <div className="space-y-3">
          <p className="text-xs leading-5 text-muted-foreground">
            Your password must contain at least 8 characters, including
            uppercase and lowercase letters and a number.
          </p>

          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:underline"
          >
            <ArrowLeft className="size-4" />
            Back to login
          </Link>
        </div>
      </Form>
    </div>
  );
}
