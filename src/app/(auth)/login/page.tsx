import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-sm space-y-8">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <span className="text-xl font-semibold">V</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight">
            VALÚ Manager
          </h1>

          <p className="text-sm text-muted-foreground">
            Accede al sistema de gestión empresarial.
          </p>
        </div>

        <LoginForm />
      </div>
    </main>
  );
}
