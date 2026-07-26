"use client";
import { Suspense, useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";

function VerifyForm() {
  const params = useSearchParams();
  const email = params.get("email") || "";
  const router = useRouter();
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const handleChange = (i: number, val: string) => {
    if (!/^[0-9]?$/.test(val)) return;
    const next = [...digits];
    next[i] = val;
    setDigits(next);
    if (val && i < 5) inputsRef.current[i + 1]?.focus();
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) inputsRef.current[i - 1]?.focus();
  };

  const verify = async () => {
    const otp = digits.join("");
    if (otp.length !== 6) {
      setError("Enter the full 6-digit code.");
      return;
    }
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({ email, token: otp, type: "signup" });
    setLoading(false);
    if (error) {
      setError("That code isn't right or has expired.");
      return;
    }
    document.cookie = "pova_guest=; path=/; max-age=0";
    router.push("/dashboard");
    router.refresh();
  };

  const resend = async () => {
    if (resendCooldown > 0) return;
    const supabase = createClient();
    await supabase.auth.resend({ type: "signup", email });
    setResendCooldown(30);
  };

  return (
    <div className="min-h-dvh flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <GlassCard>
          <div className="text-center mb-7">
            <h1 className="text-2xl text-ink">Verify your email</h1>
            <p className="text-ink-muted text-sm mt-1.5">
              Enter the 6-digit code sent to <span className="text-ink font-medium">{email}</span>
            </p>
          </div>

          {error && (
            <div role="alert" className="mb-5 p-3 rounded-xl bg-danger/10 text-danger text-sm border border-danger/20 text-center">
              {error}
            </div>
          )}

          <div className="flex justify-center gap-2 mb-6" onPaste={(e) => {
            const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
            if (text.length === 6) setDigits(text.split(""));
          }}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => { inputsRef.current[i] = el; }}
                value={d}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                inputMode="numeric"
                maxLength={1}
                aria-label={`Digit ${i + 1}`}
                className="h-14 w-11 text-center text-xl rounded-xl border border-border bg-surface focus:outline-none focus:ring-2 focus:ring-ring"
              />
            ))}
          </div>

          <Button size="lg" className="w-full" onClick={verify} loading={loading}>
            Verify email
          </Button>

          <p className="text-center text-sm text-ink-muted mt-6">
            Didn&apos;t get a code?{" "}
            <button
              onClick={resend}
              disabled={resendCooldown > 0}
              className="text-plum-700 dark:text-plum-300 font-medium hover:underline disabled:text-ink-faint disabled:no-underline"
            >
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
            </button>
          </p>
        </GlassCard>
      </div>
    </div>
  );
}

export default function VerifyPage() {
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
      <VerifyForm />
    </Suspense>
  );
}
