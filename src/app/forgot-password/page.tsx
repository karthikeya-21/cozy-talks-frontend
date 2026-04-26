import { AuthShell } from "@/components/auth/auth-shell";
import { Field, PrimaryButton } from "@/components/auth/auth-fields";

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Forgot your password?"
      description="No problem. Enter your email and the future NestJS backend can send a reset link. For now this keeps the frontend flow complete."
    >
      <form className="space-y-5">
        <Field label="Email" type="email" placeholder="Enter your email" />
        <div className="flex justify-end">
          <PrimaryButton>Email Password Reset Link</PrimaryButton>
        </div>
      </form>
    </AuthShell>
  );
}
