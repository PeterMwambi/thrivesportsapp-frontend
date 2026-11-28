"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";

import { Form } from "@/src/components/form";

import { forgotPasswordFields } from "./inputs";
import { forgotPasswordSchema, type ForgotPasswordFormOutput } from "./schema";
import { forgotPasswordRequest } from "./request";
import type { SubmitResults } from "@/src/types/form";

export function ForgotPasswordForm() {
  const [submitted, setSubmitted] = useState(false);

  async function handleForgotPassword(
    values: ForgotPasswordFormOutput
  ): Promise<SubmitResults> {
    try {
      await forgotPasswordRequest(values);

      setSubmitted(true);

      return {
        success: true,
        message:
          "If an account exists with that email address, a password reset link has been sent."
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to process your request. Please try again."
      };
    }
  }

  return (
    <div className="w-full">
      <div className="mb-7">
        <h2 className="text-center text-2xl font-bold tracking-tight text-foreground">
          Forgot Password?
        </h2>

        <p className="mt-2 text-center text-sm leading-6 text-muted-foreground">
          Enter your email address and we&apos;ll send you a link to reset your
          password.
        </p>
      </div>

      {submitted ? (
        <div className="space-y-6 text-center">
          <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-5">
            <p className="text-sm leading-6 text-foreground">
              If an account exists with that email address, you&apos;ll receive
              a password reset link shortly.
            </p>

            <p className="mt-2 text-sm text-muted-foreground">
              Please check your inbox.
            </p>
          </div>

          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:underline"
          >
            <ArrowLeft className="size-4" />
            Back to login
          </Link>
        </div>
      ) : (
        <Form<typeof forgotPasswordSchema>
          schema={forgotPasswordSchema}
          fields={forgotPasswordFields}
          onSubmit={handleForgotPassword}
          mode="onTouched"
          reValidateMode="onChange"
          submitLabel={
            <>
              Send reset link
              <ArrowRight className="size-5" />
            </>
          }
          submittingLabel={
            <>
              <LoaderCircle className="size-5 animate-spin" />
              Sending...
            </>
          }
          submitButtonClassName="h-14 w-full rounded-xl text-base !text-white"
          className="w-full gap-5"
        >
          <div className="flex justify-start">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:underline"
            >
              <ArrowLeft className="size-4" />
              Back to login
            </Link>
          </div>
        </Form>
      )}
    </div>
  );
}
