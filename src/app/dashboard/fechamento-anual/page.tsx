import type { Metadata } from "next";
import { Suspense } from "react";
import AuthGuard from "../../../components/AuthGuard";
import FechamentoAnualClient from "../../../components/fechamento-anual/FechamentoAnualClient";
import { rolesWithCapability } from "../../../types/roles";
import styles from "./page.module.css";

const ROLES = rolesWithCapability("viewReports");

export const metadata: Metadata = {
  title: "Fechamento anual | Sistema Pedagógico",
  description: "Visão demonstrativa do fechamento anual por turma e aluno.",
};

function LoadingState() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-8 md:px-8" aria-label="Carregando fechamento anual">
      <div className="h-8 w-64 animate-pulse rounded-lg bg-[var(--bg-card-hover)]" />
      <div className="h-24 animate-pulse rounded-2xl bg-[var(--bg-card)]" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-24 animate-pulse rounded-2xl bg-[var(--bg-card)]" />)}
      </div>
      <div className="h-80 animate-pulse rounded-2xl bg-[var(--bg-card)]" />
    </main>
  );
}

export default function FechamentoAnualPage() {
  return (
    <div className={styles.printScope}>
      <Suspense fallback={<LoadingState />}>
        <AuthGuard allow={ROLES}>
          <FechamentoAnualClient />
        </AuthGuard>
      </Suspense>
    </div>
  );
}
