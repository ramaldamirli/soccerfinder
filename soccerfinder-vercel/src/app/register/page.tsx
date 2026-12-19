import { AuthForm } from "@/components/AuthForm";

export default function RegisterPage() {
  return (
    <div className="py-6 sm:py-10">
      <AuthForm initialMode="register" redirectTo="/" />
    </div>
  );
}
