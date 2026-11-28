"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle } from "lucide-react";

import { Form } from "@/src/components/form";
import { ToastNotify } from "@/src/components/ui/toast";

import { loginFields } from "./inputs";
import { loginSchema, LoginFormInput, LoginFormOutput } from "./schema";
import { loginRequest } from "./request";
import { SubmitResults } from "@/src/types/form";

export function LoginForm() {
  const router = useRouter();

  const [serverError, setServerError] = useState("");

  async function handleLogin(values: LoginFormOutput): Promise<SubmitResults> {
    setServerError("");

    try {
      const destination = await loginRequest(values);

      router.replace(destination);
      return {
        success: true,
        message: "Login successful. Welcome back!"
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to log in. Please check your credentials."
      };
    }
  }

  return (
    <div className="w-full">
      <div className="mb-7">
        <h2 className="text-center text-2xl font-bold tracking-tight text-foreground">
          Log in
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

      <Form<typeof loginSchema>
        schema={loginSchema}
        fields={loginFields}
        onSubmit={handleLogin}
        mode="onTouched"
        reValidateMode="onChange"
        submitLabel={
          <>
            Go to my account
            <ArrowRight className="size-5" />
          </>
        }
        submittingLabel={
          <>
            <LoaderCircle className="size-5 animate-spin" />
            Logging in...
          </>
        }
        submitButtonClassName="h-14 w-full rounded-xl text-base !text-white"
        className="w-full gap-5"
      >
        <div className="space-y-3">
          <div className="flex justify-start">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-primary transition-colors hover:underline"
            >
              Forgot Password?
            </Link>
          </div>
        </div>
      </Form>
    </div>
  );
}
