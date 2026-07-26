"use client";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/ui/card";
import { GoogleButton } from "@/components/auth/google-button";
import { loginSchema, type LoginInput } from "@/lib/validation/auth";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { rememberMe: true },
  });

  const onSubmit = async (values: LoginInput) => {
    setFormError(null);
    const supabase = createClient();
    // Remember Me → persistent session (30d refresh rotation, Supabase default);
    // unchecked → session-only cookie cleared when the browser closes.
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error) {
      setFormError(
        error.message.toLowerCase().includes("invalid")
          ? "That email or password isn't right. Try again."
          : error.message
      );
      return;
    }
    document.cookie = "pova_guest=; path=/; max-age=0";
    router.push(next);
    router.refresh();
  };

  const continueAsGuest = () => {
    document.cookie = "pova_guest=1; path=/; max-age=" + 60 * 60 * 24 * 30;
    router.push("/dashboard");
  };

  return (
    <div className="min-h-dvh flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md"
      >
        <GlassCard>
          <div className="text-center mb-7">
            <h1 className="text-2xl text-ink">Welcome back</h1>
            <p className="text-ink-muted text-sm mt-1.5">Sign in to continue with Pova</p>
          </div>

          {formError && (
            <div role="alert" className="mb-5 p-3 rounded-xl bg-danger/10 text-danger text-sm border border-danger/20">
              {formError}
            </div>
          )}

          <GoogleButton next={next} />

          <div className="flex items-center gap-3 my-6">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-ink-faint">or with email</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register("email")}
            />
            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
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

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-ink-muted cursor-pointer select-none">
                <input type="checkbox" className="rounded border-border accent-plum-700" {...register("rememberMe")} />
                Remember me for 30 days
              </label>
              <Link href="/forgot-password" className="text-plum-700 dark:text-plum-300 hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
              Sign in
            </Button>
          </form>

          <Button variant="ghost" size="md" className="w-full mt-3" onClick={continueAsGuest} type="button">
            Continue as guest
          </Button>

          <p className="text-center text-sm text-ink-muted mt-6">
            New to Pova?{" "}
            <Link href="/signup" className="text-plum-700 dark:text-plum-300 font-medium hover:underline">
              Create an account
            </Link>
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-md">
            <GlassCard>
              <div className="text-center py-8 text-ink-muted text-sm">Loading...</div>
            </GlassCard>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
