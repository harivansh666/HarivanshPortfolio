import { Suspense } from "react";
import LoginForm from "./LoginForm";

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-background dot-bg flex items-center justify-center px-6">
      <Suspense fallback={<div className="w-full max-w-sm h-64 animate-pulse bg-surface rounded-2xl" />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
