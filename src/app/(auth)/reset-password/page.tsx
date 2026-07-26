"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/ui/card";
import { PasswordStrength } from "@/components/auth/password-strength";
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/validation/auth";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema) });

  const password = watch("password", "");

  const onSubmit = async (values: ResetPasswordInput) => {
    setFormError(null);
    const supabase = createClient();
    // Supabase session already carries the recovery token from the reset-link
    // redirect, so we just call updateUser.
    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      setFormError(error.message || "Couldn't reset your password. The link may have expired.");
      return;
    }
    router.push("/login?reset=success");
  };

  return (
    <div className="min-h-dvh flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <GlassCard>
          <div className="mb-7">
            <h1 className="text-2xl text-ink">Set a new password</h1>
            <p className="text-ink-muted text-sm mt-1.5">Choose something you haven&apos;t used before.</p>
          </div>
          {formError && (
            <div role="alert" className="mb-5 p-3 rounded-xl bg-danger/10 text-danger text-sm border border-danger/20">
              {formError}
            </div>
          )}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <Input
                label="New password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                error={errors.password?.message}
                endAdornment={
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="text-ink-faint hover:text-ink-muted"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                {...register("password")}
              />
              <div className="mt-2">
                <PasswordStrength password={password} />
              </div>
            </div>
            <Input
              label="Confirm new password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />
            <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
              Reset password
            </Button>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}
