import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <div className="py-6 sm:py-10">
      <AuthForm initialMode="login" redirectTo="/" />
    </div>
  );
}
