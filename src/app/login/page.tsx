"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api";

import { AuthShell } from "@/components/auth/auth-shell";
import { PrimaryButton } from "@/components/auth/auth-fields";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { isAuthenticated, isReady, login } = useAuth();

  useEffect(() => {
    if (isReady && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, isReady, router]);

  if (!isReady || isAuthenticated) {
    return null;
  }

  return (
    <AuthShell
      title="Sign in"
      description="Sign in to your CozyTalks account."
      footer={
        <>
          <Link href="/forgot-password" className="underline transition hover:text-slate-700">
            Forgot your password?
          </Link>
        </>
      }
    >
      <form
        className="space-y-5"
        onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const formData = new FormData(form);

          try {
            await login({
              email: String(formData.get("email") ?? ""),
              password: String(formData.get("password") ?? ""),
            });
            router.push("/dashboard");
          } catch (error) {
            const message =
              error instanceof ApiError ? error.message : "Login failed. Please try again.";
            showToast({
              variant: "error",
              title: "Login failed",
              description: message,
            });
          }
        }}
      >
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
          <input
            name="email"
            type="email"
            placeholder="Enter your email"
            autoComplete="email"
            className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Password</span>
          <input
            name="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
        </label>

        <label className="flex items-center gap-3 text-sm text-slate-600">
          <input type="checkbox" defaultChecked className="h-4 w-4 rounded border-slate-300 text-slate-900" />
          Remember me
        </label>

        <div className="flex items-center justify-end gap-3">
          <Link href="/register" className="text-sm text-slate-500 underline transition hover:text-slate-700">
            Create account
          </Link>
          <PrimaryButton>Sign in</PrimaryButton>
        </div>
      </form>
    </AuthShell>
  );
}
