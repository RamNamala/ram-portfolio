import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";

export default function AdminLogin({ searchParams }: PageProps<"/admin/login">) {
  return (
    <div className="mx-auto max-w-md py-16">
      <p className="readout">
        SYS.ADMIN<span aria-hidden>{" // "}</span>
        <span className="text-signal">SIGN IN</span>
      </p>
      <h1 className="mt-3 text-h2 font-semibold tracking-tight">Admin sign-in</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Enter your email and you&apos;ll get a one-time sign-in link.
      </p>
      <Suspense fallback={<LoginForm linkError={false} />}>
        <LoginWithError searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function LoginWithError({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { error } = await searchParams;
  return <LoginForm linkError={error === "link"} />;
}
