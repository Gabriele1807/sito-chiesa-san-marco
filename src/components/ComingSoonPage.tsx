"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useAuth } from "@/components/auth/AuthContext";
import { Lock } from "lucide-react";
import SectionHeading from "@/components/ornament/SectionHeading";

interface ComingSoonPageProps {
  title: string;
  description: string;
  children?: React.ReactNode;
}

export default function ComingSoonPage({ title, description, children }: ComingSoonPageProps) {
  const t = useTranslations("common");
  const { type } = useAuth();
  const isAdmin = type === "admin";

  // Se admin, mostra il contenuto
  if (isAdmin && children) {
    return <>{children}</>;
  }

  // Altrimenti, mostra COMING SOON
  return (
    <>
      <SectionHeading
        as="h1"
        testata={false}
        title={title}
        description={description || t("comingSoonDescription")}
      />
      <p className="mt-6 flex items-center gap-2 text-base text-muted">
        <Lock className="h-4 w-4 shrink-0" aria-hidden />
        {t("adminOnly")}
      </p>
      <Link href="/" className="btn-primary mt-4 self-start">
        {t("backHome")}
      </Link>
    </>
  );
}
