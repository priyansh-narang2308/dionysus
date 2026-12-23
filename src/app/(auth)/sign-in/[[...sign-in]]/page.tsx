import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4">
      <SignIn fallbackRedirectUrl="/sync-user" />
    </div>
  );
}
