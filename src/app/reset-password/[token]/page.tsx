import { ResetPasswordForm } from "@/components/PasswordResetForms";
import type { Metadata } from "next";

export const metadata: Metadata = {
  referrer: "no-referrer",
};

export default async function ResetPassword({ params }: PageProps<"/reset-password/[token]">) {
  const { token } = await params;
  return <ResetPasswordForm token={token} />;
}
