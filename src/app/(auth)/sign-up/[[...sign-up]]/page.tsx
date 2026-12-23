import { SignUp } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4">
      <SignUp fallbackRedirectUrl="/sync-user" />
    </div>
  );
}