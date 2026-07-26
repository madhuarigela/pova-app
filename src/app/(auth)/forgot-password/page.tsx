"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/ui/card";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validation/auth";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async ({ email }: ForgotPasswordInput) => {
    setFormError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    // Always show success regardless of whether the email exists —
    // prevents leaking which emails are registered.
    if (error && error.status !== 400) setFormError("Something went wrong. Please try again.");
    setSent(true);
  };

  return (
    <div className="min-h-dvh flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <GlassCard>
          {sent ? (
            <div className="text-center py-4">
              <MailCheck className="h-10 w-10 text-plum-700 dark:text-plum-300 mx-auto mb-4" />
              <h1 className="text-xl text-ink">Check your inbox</h1>
              <p className="text-ink-muted text-sm mt-2">
                If an account exists for that email, we&apos;ve sent a link to reset your password.
              </p>
              <Link href="/login" className="inline-flex items-center gap-1.5 text-sm text-plum-700 dark:text-plum-300 hover:underline mt-6">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-7">
                <h1 className="text-2xl text-ink">Reset your password</h1>
                <p className="text-ink-muted text-sm mt-1.5">
                  Enter your email and we&apos;ll send a reset link.
                </p>
              </div>
              {formError && (
                <div role="alert" className="mb-5 p-3 rounded-xl bg-danger/10 text-danger text-sm border border-danger/20">
                  {formError}
                </div>
              )}
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                <Input
                  label="Email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  error={errors.email?.message}
                  {...register("email")}
                />
                <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
                  Send reset link
                </Button>
              </form>
              <Link href="/login" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink mt-6">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
              </Link>
            </>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
