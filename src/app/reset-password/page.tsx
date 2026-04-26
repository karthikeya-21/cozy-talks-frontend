import { AuthShell } from "@/components/auth/auth-shell";
import { Field, PrimaryButton } from "@/components/auth/auth-fields";

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Reset Password"
      description="This mirrors the Laravel reset flow, ready for backend integration later."
    >
      <form className="space-y-5">
        <Field label="Email" type="email" placeholder="Enter your email" />
        <Field label="Password" type="password" placeholder="Enter your new password" />
        <Field label="Confirm Password" type="password" placeholder="Confirm your new password" />
        <div className="flex justify-end">
          <PrimaryButton>Reset Password</PrimaryButton>
        </div>
      </form>
    </AuthShell>
  );
}
