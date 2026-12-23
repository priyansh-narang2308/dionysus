import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="bg-ink text-mist relative isolate flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,rgb(27_79_216/0.22),transparent_70%),radial-gradient(45%_35%_at_80%_100%,rgb(111_200_255/0.10),transparent_70%)]"
      />
      <SignIn fallbackRedirectUrl="/sync-user" />
    </div>
  );
}
