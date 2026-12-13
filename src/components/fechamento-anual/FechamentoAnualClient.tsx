"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Download,
  FileSpreadsheet,
  Info,
  Printer,
  Search,
  ShieldCheck,
  TrendingDown,
  UserRoundX,
  UsersRound,
  X,
} from "lucide-react";

type FiltroSituacao = "todas" | "pendentes" | "abaixo" | "reprovados";
type NotaMateria = {
  nome: string;
  bimestres: [number | null, number | null, number | null, number | null];
  soma: number | null;
  media: number | null;
  provaFinal: number | null;
  conceito: number | null;
  pendente: boolean;
};
type Aluno = {
  id: string;
  nome: string;
  chamada: number;
  turma: string;
  anoSerie: number;
  materias: NotaMateria[];
};

const materias = ["Língua Portuguesa", "Matemática", "Ciências", "História", "Geografia", "Inglês", "Arte", "Educação Física"];
const turmas = [
  { nome: "6º Ano A", anoSerie: 6 },
  { nome: "7º Ano A", anoSerie: 7 },
  { nome: "8º Ano A", anoSerie: 8 },
  { nome: "9º Ano A", anoSerie: 9 },
];
const nomes = [
  "Ana Almeida Costa", "Bruno Araújo Lima", "Camila Barbosa Rocha", "Daniel Cardoso Silva",
  "Elisa Carvalho Santos", "Felipe Castro Nogueira", "Giovana Dias Ribeiro", "Helena Fernandes Melo",
  "João Ferreira Souza", "Larissa Gomes Teixeira", "Lucas Lopes Vieira", "Mariana Martins Azevedo",
];

function criarDadosDemonstrativos(): Aluno[] {
  return turmas.flatMap((turma, turmaIndex) =>
    nomes.slice(turmaIndex * 3, turmaIndex * 3 + 3).map((nome, alunoIndex) => {
      const chamada = turmaIndex * 3 + alunoIndex + 1;
      const materiasDoAluno = materias.map((materia, materiaIndex) => {
        const materiaCritica = chamada % 6 === 0 && materiaIndex < 3;
        const bimestres = [0, 1, 2, 3].map((bimestre) => {
          if ((chamada + materiaIndex + bimestre) % 19 === 0) return null;
          const bruto = materiaCritica
            ? 3.1 + ((chamada + materiaIndex + bimestre) % 10) / 10
            : 4.1 + ((chamada * 13 + materiaIndex * 9 + bimestre * 7) % 59) / 10;
          return Math.min(10, Number(bruto.toFixed(1)));
        }) as NotaMateria["bimestres"];
        const completa = bimestres.every((nota) => nota !== null);
        const soma = completa ? Number(bimestres.reduce<number>((total, nota) => total + (nota ?? 0), 0).toFixed(1)) : null;
        const media = soma === null ? null : Number((soma / 4).toFixed(2));
        const precisaProva = soma !== null && soma < 20;
        const provaFinal = precisaProva && !materiaCritica && (chamada + materiaIndex) % 3 !== 0
          ? ((chamada + materiaIndex) % 2 === 0 ? 5.4 : 4.2)
          : null;
        const conceito = media === null ? null : provaFinal !== null && provaFinal >= 5 ? provaFinal : media;
        return {
          nome: materia,
          bimestres,
          soma,
          media,
          provaFinal,
          conceito,
          pendente: !completa || (precisaProva && provaFinal === null),
        };
      });
      return { id: `${turma.nome}-${chamada}`, nome, chamada, turma: turma.nome, anoSerie: turma.anoSerie, materias: materiasDoAluno };
    }),
  );
}

const alunosDemo = criarDadosDemonstrativos();
const escolaDemo = "Escola Estadual Modelo Horizonte (DEMONSTRAÇÃO)";
const anoDemo = 2026;
const escopoParcialDemo = false;
const podeLancarDemo = true;
const cardStyle = { background: "var(--bg-card)", border: "1px solid var(--border-subtle)", boxShadow: "var(--shadow-card)" } as const;
const inputStyle = { background: "var(--bg-app)", border: "1px solid var(--border-subtle)", color: "var(--text-primary)" } as const;

function formatarNota(nota: number | null, casas = 1) {
  return nota === null ? "—" : nota.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

function situacaoAluno(aluno: Aluno) {
  const conceitos = aluno.materias.map((materia) => materia.conceito);
  const abaixo = conceitos.filter((nota) => nota !== null && nota < 5).length;
  const pendente = aluno.materias.some((materia) => materia.pendente);
  const reprovado = abaixo >= 3 && ![7, 8].includes(aluno.anoSerie);
  if (reprovado) return "reprovados";
  if (pendente) return "pendentes";
  if (abaixo > 0) return "abaixo";
  return "todas";
}

function contarMateriasAbaixo(aluno: Aluno) {
  return aluno.materias.filter((materia) => materia.conceito !== null && materia.conceito < 5).length;
}

function exportarCsv(alunos: Aluno[]) {
  const linhas = [["Escola", "Ano letivo", "Turma", "Nº chamada", "Aluno", "Matéria", "Média anual", "Prova final", "Conceito final"]];
  for (const aluno of alunos) {
    for (const materia of aluno.materias) {
      linhas.push([
        escolaDemo,
        String(anoDemo),
        aluno.turma,
        String(aluno.chamada),
        aluno.nome,
        materia.nome,
        formatarNota(materia.media),
        formatarNota(materia.provaFinal),
        formatarNota(materia.conceito),
      ]);
    }
  }
  const csv = `\uFEFF${linhas.map((linha) => linha.map((celula) => `"${celula.replaceAll('"', '""')}"`).join(";")).join("\r\n")}`;
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `fechamento-anual-${anoDemo}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function statusDaMateria(materia: NotaMateria) {
  if (materia.pendente) return { texto: "Pend.", cor: "var(--status-warning-bg)", fundo: "var(--status-warning-tint)" };
  if (materia.conceito !== null && materia.conceito < 5) return { texto: "< 5", cor: "var(--status-danger-bg)", fundo: "var(--status-danger-tint)" };
  if (materia.provaFinal !== null && materia.provaFinal >= 5) return { texto: "Prova", cor: "var(--brand-primary)", fundo: "var(--bg-sidebar-active)" };
  return { texto: "Atingida", cor: "var(--status-success-bg)", fundo: "var(--status-success-tint)" };
}

function KpiCard({ titulo, valor, legenda, icon: Icon, tom }: {
  titulo: string;
  valor: number | string;
  legenda: string;
  icon: typeof UsersRound;
  tom?: "success" | "warning" | "danger";
}) {
  const cor = tom === "success" ? "var(--status-success-bg)" : tom === "warning" ? "var(--status-warning-bg)" : tom === "danger" ? "var(--status-danger-bg)" : "var(--text-secondary)";
  return (
    <article className="flex min-h-32 flex-col justify-between rounded-2xl p-4" style={cardStyle}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold leading-relaxed text-[var(--text-secondary)]">{titulo}</p>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl" style={{ color: cor, background: `color-mix(in srgb, ${cor} 12%, var(--bg-card))` }}>
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <span className="font-mono text-3xl font-bold tabular-nums" style={{ color: tom ? cor : "var(--text-primary)" }}>{valor}</span>
        <span className="max-w-24 text-right text-[11px] leading-relaxed text-[var(--text-secondary)]">{legenda}</span>
      </div>
    </article>
  );
}

function Legenda() {
  const itens = [
    { label: "Média atingida", cor: "var(--status-success-bg)", fundo: "var(--status-success-tint)" },
    { label: "Prova final", cor: "var(--brand-primary)", fundo: "var(--bg-sidebar-active)" },
    { label: "Abaixo de 5", cor: "var(--status-danger-bg)", fundo: "var(--status-danger-tint)" },
    { label: "Pendente", cor: "var(--status-warning-bg)", fundo: "var(--status-warning-tint)" },
  ];
  return <div className="flex flex-wrap gap-1.5" aria-label="Legenda das notas">
    {itens.map((item) => <span key={item.label} className="rounded-full px-2.5 py-1 text-[10px] font-semibold" style={{ color: item.cor, background: item.fundo }}>{item.label}</span>)}
  </div>;
}

function MatrizTurma({ turma, alunos, aoSelecionar }: { turma: string; alunos: Aluno[]; aoSelecionar: (aluno: Aluno) => void }) {
  const dadosMaterias = alunos[0]?.materias ?? [];
  return (
    <section className="overflow-hidden rounded-2xl" style={cardStyle} aria-label={`Fechamento da turma ${turma}`}>
      <header className="flex flex-col gap-3 border-b border-[var(--border-subtle)] px-4 py-4 lg:flex-row lg:items-center lg:justify-between lg:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--bg-sidebar-active)] text-[var(--brand-primary)]"><UsersRound size={19} aria-hidden="true" /></span>
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">{turma}</h2>
            <p className="text-xs text-[var(--text-secondary)]">{alunos.length} alunos · fechamento por matéria</p>
          </div>
        </div>
        <Legenda />
      </header>
      <div className="max-h-[34rem] overflow-auto overscroll-contain">
        <table className="w-full min-w-[980px] border-separate border-spacing-0 text-left text-xs">
          <thead className="sticky top-0 z-20 bg-[var(--bg-card)] text-[var(--text-secondary)] shadow-sm">
            <tr>
              <th scope="col" className="sticky left-0 z-30 min-w-56 border-b border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 text-left font-semibold">Aluno</th>
              {dadosMaterias.map((materia) => <th scope="col" key={materia.nome} className="min-w-24 border-b border-[var(--border-subtle)] px-2 py-3 text-center font-semibold">{materia.nome}</th>)}
              <th scope="col" className="min-w-24 border-b border-[var(--border-subtle)] px-3 py-3 text-center font-semibold">Situação</th>
            </tr>
          </thead>
          <tbody>
            {alunos.map((aluno) => {
              const pendentes = aluno.materias.filter((materia) => materia.pendente).length;
              const abaixo = contarMateriasAbaixo(aluno);
              const situacao = situacaoAluno(aluno);
              return (
                <tr key={aluno.id} className="group hover:bg-[var(--bg-card-hover)]">
                  <th scope="row" className="sticky left-0 z-10 border-b border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 text-left group-hover:bg-[var(--bg-card-hover)]">
                    <button type="button" onClick={() => aoSelecionar(aluno)} className="flex w-full items-center gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" aria-label={`Abrir boletim final de ${aluno.nome}`}>
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--bg-card-hover)] text-[11px] font-bold text-[var(--text-secondary)]">{aluno.chamada}</span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-[var(--text-primary)]">{aluno.nome}</span>
                        <span className="mt-0.5 block text-[10px] font-medium text-[var(--text-secondary)]">
                          {pendentes > 0 ? `${pendentes} pendência${pendentes > 1 ? "s" : ""}` : abaixo > 0 ? `${abaixo} matéria${abaixo > 1 ? "s" : ""} abaixo de 5` : "Sem pendências"}
                        </span>
                      </span>
                    </button>
                  </th>
                  {aluno.materias.map((materia) => {
                    const status = statusDaMateria(materia);
                    const descricao = `${materia.nome}: média anual ${formatarNota(materia.media, 2)}, prova final ${formatarNota(materia.provaFinal)}, conceito final ${formatarNota(materia.conceito, 2)}. ${materia.pendente ? "Há lançamento pendente." : status.texto}.`;
                    return (
                      <td key={materia.nome} className="border-b border-[var(--border-subtle)] px-1.5 py-2 text-center">
                        <button type="button" onClick={() => aoSelecionar(aluno)} title={descricao} aria-label={`${aluno.nome}. ${descricao}`} className="mx-auto flex min-h-11 min-w-[4.75rem] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 transition-colors hover:ring-1 hover:ring-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" style={{ background: status.fundo }}>
                          <span className="font-mono text-sm font-bold tabular-nums" style={{ color: status.cor }}>{formatarNota(materia.conceito)}</span>
                          <span className="text-[9px] font-semibold leading-none" style={{ color: status.cor }}>{status.texto}</span>
                        </button>
                      </td>
                    );
                  })}
                  <td className="border-b border-[var(--border-subtle)] px-3 py-2 text-center">
                    <span className="inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold" style={{ color: situacao === "reprovados" ? "var(--status-danger-bg)" : situacao === "pendentes" ? "var(--status-warning-bg)" : situacao === "abaixo" ? "var(--status-danger-bg)" : "var(--status-success-bg)", background: situacao === "reprovados" || situacao === "abaixo" ? "var(--status-danger-tint)" : situacao === "pendentes" ? "var(--status-warning-tint)" : "var(--status-success-tint)" }}>
                      {situacao === "reprovados" ? "Reprovado" : situacao === "pendentes" ? "Pendente" : situacao === "abaixo" ? "Em atenção" : "Regular"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <footer className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-4 py-2.5 text-[11px] text-[var(--text-secondary)]">
        <span>Selecione um aluno para abrir o boletim.</span>
        <span className="shrink-0 tabular-nums">{alunos.length} registros</span>
      </footer>
    </section>
  );
}

function BoletimModal({ aluno, aoFechar }: { aluno: Aluno | null; aoFechar: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (aluno && !dialog.open) dialog.showModal();
    if (!aluno && dialog.open) dialog.close();
  }, [aluno]);

  const medias = aluno?.materias.map((materia) => materia.conceito).filter((valor): valor is number => valor !== null) ?? [];
  const mediaGeral = medias.length > 0 ? medias.reduce((total, nota) => total + nota, 0) / medias.length : null;
  const quantidadeAbaixo = aluno ? contarMateriasAbaixo(aluno) : 0;
  const status = aluno ? situacaoAluno(aluno) : "todas";
  const descricao = status === "reprovados" ? "Reprovado por nota" : status === "pendentes" ? "Fechamento pendente" : status === "abaixo" ? "Em acompanhamento" : "Médias atingidas";

  return (
    <dialog ref={dialogRef} className="boletim-dialog w-[min(96vw,1120px)] max-w-none rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-0 text-[var(--text-primary)] shadow-2xl backdrop:bg-black/65" onClose={aoFechar} aria-labelledby="boletim-titulo">
      {aluno && <div className="boletim-conteudo p-5 sm:p-7">
        <header className="boletim-identificacao flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--text-secondary)]">Boletim final · {anoDemo}</p>
            <h2 id="boletim-titulo" className="mt-1 text-xl font-bold sm:text-2xl">{aluno.nome}</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{escolaDemo} · {aluno.turma} · chamada {aluno.chamada}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full px-3 py-1.5 text-xs font-bold" style={{ color: status === "reprovados" ? "var(--status-danger-bg)" : status === "pendentes" ? "var(--status-warning-bg)" : "var(--status-success-bg)", background: status === "reprovados" ? "var(--status-danger-tint)" : status === "pendentes" ? "var(--status-warning-tint)" : "var(--status-success-tint)" }}>{descricao}</span>
            <button type="button" onClick={aoFechar} className="print-hide grid size-9 place-items-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]" aria-label="Fechar boletim"><X size={18} /></button>
          </div>
        </header>
        <div className="mt-5 overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
          <table className="boletim-table w-full min-w-[820px] text-xs">
            <thead className="bg-[var(--bg-card-hover)] text-[var(--text-secondary)]">
              <tr>
                <th scope="col" className="px-3 py-3 text-left">Matéria</th>
                {["1º bim.", "2º bim.", "3º bim.", "4º bim.", "Soma", "Média anual", "Prova final", "Conceito final"].map((titulo) => <th scope="col" key={titulo} className={`px-2 py-3 text-center ${titulo === "Conceito final" ? "boletim-conceito bg-[var(--status-success-tint)] text-[var(--status-success-bg)]" : ""}`}>{titulo}</th>)}
              </tr>
            </thead>
            <tbody>
              {aluno.materias.map((materia) => <tr key={materia.nome} className="border-t border-[var(--border-subtle)]">
                <th scope="row" className="px-3 py-3 text-left font-semibold">{materia.nome}</th>
                {materia.bimestres.map((nota, index) => <td key={index} className="px-2 py-3 text-center font-mono tabular-nums">{formatarNota(nota)}</td>)}
                <td className="px-2 py-3 text-center font-mono tabular-nums">{formatarNota(materia.soma)}</td>
                <td className="px-2 py-3 text-center font-mono tabular-nums">{formatarNota(materia.media, 2)}</td>
                <td className="px-2 py-3 text-center font-mono tabular-nums">{formatarNota(materia.provaFinal)}</td>
                <td className="boletim-conceito bg-[var(--status-success-tint)] px-2 py-3 text-center font-mono font-bold tabular-nums">{formatarNota(materia.conceito, 2)}{materia.provaFinal !== null && materia.provaFinal < 5 && <span className="ml-1 inline-block rounded bg-[var(--status-warning-tint)] px-1 py-0.5 font-sans text-[9px] font-semibold text-[var(--status-warning-bg)]">não substituiu</span>}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
        <footer className="mt-5 flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="rounded-xl px-4 py-3" style={{ ...cardStyle, background: "var(--bg-app)" }}>
            <p className="text-xs font-medium text-[var(--text-secondary)]">Média geral informativa</p>
            <p className="mt-0.5 font-mono text-xl font-bold tabular-nums">{formatarNota(mediaGeral, 2)} <span className="font-sans text-xs font-normal text-[var(--text-secondary)]">· {quantidadeAbaixo} matérias abaixo de 5</span></p>
          </div>
          <div className="print-hide flex flex-wrap justify-end gap-2">
            <button type="button" onClick={aoFechar} className="rounded-xl border border-[var(--border-strong)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]">Fechar</button>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white" style={{ background: "var(--brand-primary-solid)" }}><Printer size={16} />Imprimir / salvar boletim em PDF</button>
          </div>
        </footer>
      </div>}
    </dialog>
  );
}

export default function FechamentoAnualClient() {
  const [turmaId, setTurmaId] = useState("todas");
  const [situacao, setSituacao] = useState<FiltroSituacao>("todas");
  const [busca, setBusca] = useState("");
  const [anoLetivo, setAnoLetivo] = useState(String(anoDemo));
  const [alunoSelecionado, setAlunoSelecionado] = useState<Aluno | null>(null);

  const alunosFiltrados = useMemo(() => alunosDemo.filter((aluno) => {
    if (anoLetivo !== String(anoDemo)) return false;
    if (turmaId !== "todas" && aluno.turma !== turmaId) return false;
    if (situacao !== "todas" && situacaoAluno(aluno) !== situacao) return false;
    return aluno.nome.toLocaleLowerCase("pt-BR").includes(busca.trim().toLocaleLowerCase("pt-BR"));
  }), [anoLetivo, turmaId, situacao, busca]);

  const grupos = useMemo(() => turmas
    .map((turma) => ({ ...turma, alunos: alunosFiltrados.filter((aluno) => aluno.turma === turma.nome) }))
    .filter((turma) => turma.alunos.length > 0), [alunosFiltrados]);

  const kpis = useMemo(() => {
    const conceitos = alunosFiltrados.flatMap((aluno) => aluno.materias.map((materia) => materia.conceito));
    return {
      alunos: alunosFiltrados.length,
      todas: alunosFiltrados.filter((aluno) => situacaoAluno(aluno) === "todas").length,
      pendentes: alunosFiltrados.filter((aluno) => situacaoAluno(aluno) === "pendentes").length,
      provas: alunosFiltrados.filter((aluno) => aluno.materias.some((materia) => materia.pendente && materia.soma !== null && materia.soma < 20)).length,
      abaixo: conceitos.filter((conceito) => conceito !== null && conceito < 5).length,
      reprovados: alunosFiltrados.filter((aluno) => situacaoAluno(aluno) === "reprovados").length,
    };
  }, [alunosFiltrados]);

  const filtrosAtivos = Number(turmaId !== "todas") + Number(situacao !== "todas") + Number(busca.trim().length > 0) + Number(anoLetivo !== String(anoDemo));
  const limparFiltros = () => { setTurmaId("todas"); setSituacao("todas"); setBusca(""); setAnoLetivo(String(anoDemo)); };

  return (
    <main className="fechamento-page mx-auto flex min-h-screen w-full max-w-[1440px] flex-col gap-5 px-4 py-6 text-[var(--text-primary)] sm:px-6 lg:gap-6 lg:px-8 lg:py-8">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Link href="/analytics" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-link)]">
            <span aria-hidden="true">←</span> Visão geral pedagógica
          </Link>
          <div className="mt-3 flex items-start gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--bg-sidebar-active)] text-[var(--brand-primary)]"><Award size={24} aria-hidden="true" /></span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">Fechamento anual</h1>
                <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-1 text-[10px] font-semibold text-[var(--text-secondary)]">Prévia visual · dados fictícios</span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)]">
                <span>{escolaDemo}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-card)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]"><CalendarDays size={13} />Ano letivo {anoLetivo}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <button type="button" onClick={() => exportarCsv(alunosFiltrados)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]"><Download size={16} />Exportar CSV</button>
          {podeLancarDemo && <Link href="/dashboard/avaliacoes" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm" style={{ background: "var(--brand-primary-solid)" }}><BookOpen size={16} />Lançar prova final</Link>}
        </div>
      </header>

      {escopoParcialDemo && <div className="flex items-start gap-3 rounded-xl border px-4 py-3 text-sm" style={{ background: "var(--status-warning-tint)", borderColor: "var(--status-warning-bg)", color: "var(--text-primary)" }}><ShieldCheck size={18} className="mt-0.5 shrink-0" /><p><strong>Visão restrita:</strong> os dados exibidos correspondem apenas às turmas autorizadas para o seu perfil.</p></div>}

      <details className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 shadow-[var(--shadow-card)]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold marker:hidden">
          <span className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-lg bg-[var(--bg-sidebar-active)] text-[var(--brand-primary)]"><Info size={16} /></span>Regras do fechamento anual</span>
          <ChevronDown size={17} className="text-[var(--text-secondary)] transition-transform group-open:rotate-180" />
        </summary>
        <div className="mt-3 grid gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)] sm:grid-cols-2 lg:grid-cols-4">
          <p><strong className="text-[var(--text-primary)]">Média anual:</strong> quatro bimestres somados e divididos por quatro.</p>
          <p><strong className="text-[var(--text-primary)]">Prova final:</strong> indicada quando a soma anual fica abaixo de 20 pontos.</p>
          <p><strong className="text-[var(--text-primary)]">Substituição:</strong> a nota da prova substitui a média somente se for igual ou superior a 5.</p>
          <p><strong className="text-[var(--text-primary)]">Acompanhamento:</strong> 3 ou mais matérias abaixo de 5; regra demonstrativa com exceção de 7º/8º ano.</p>
        </div>
        <p className="mt-3 text-[10px] text-[var(--text-secondary)]">Conteúdo demonstrativo, não constitui decisão pedagógica nem representa dados reais da escola.</p>
      </details>

      <section className="rounded-2xl p-4 sm:p-5" style={cardStyle} aria-label="Filtros do fechamento anual">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-lg bg-[var(--bg-card-hover)] text-[var(--text-secondary)]"><FileSpreadsheet size={16} /></span><h2 className="text-sm font-bold">Filtros</h2></div>
          <span className="rounded-full bg-[var(--bg-card-hover)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)]">{filtrosAtivos} ativo{filtrosAtivos === 1 ? "" : "s"}</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-[var(--text-secondary)]">Escola
            <select value={escolaDemo} disabled className="h-11 w-full min-w-0 rounded-xl px-3 text-sm disabled:opacity-70" style={inputStyle} aria-label="Escola"><option>{escolaDemo}</option></select>
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-[var(--text-secondary)]">Ano letivo
            <select value={anoLetivo} onChange={(event) => setAnoLetivo(event.target.value)} className="h-11 w-full min-w-0 rounded-xl px-3 text-sm" style={inputStyle} aria-label="Ano letivo"><option value="2026">2026</option><option value="2025">2025</option></select>
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-[var(--text-secondary)]">Turma
            <select value={turmaId} onChange={(event) => setTurmaId(event.target.value)} className="h-11 w-full min-w-0 rounded-xl px-3 text-sm" style={inputStyle} aria-label="Turma"><option value="todas">Todas as turmas</option>{turmas.map((turma) => <option key={turma.nome} value={turma.nome}>{turma.nome}</option>)}</select>
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-[var(--text-secondary)]">Situação
            <select value={situacao} onChange={(event) => setSituacao(event.target.value as FiltroSituacao)} className="h-11 w-full min-w-0 rounded-xl px-3 text-sm" style={inputStyle} aria-label="Situação"><option value="todas">Todas as situações</option><option value="pendentes">Pendentes</option><option value="abaixo">Abaixo da média</option>{!escopoParcialDemo && <option value="reprovados">Reprovados</option>}</select>
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-[var(--text-secondary)]">Buscar aluno
            <span className="relative flex items-center">
              <Search size={16} className="pointer-events-none absolute left-3 text-[var(--text-secondary)]" aria-hidden="true" />
              <input type="search" value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Nome do aluno" className="h-11 w-full rounded-xl py-2 pl-9 pr-10 text-sm placeholder:text-[var(--text-secondary)]" style={inputStyle} />
              {busca && <button type="button" onClick={() => setBusca("")} className="absolute right-2 grid size-8 place-items-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]" aria-label="Limpar busca"><X size={15} /></button>}
            </span>
          </label>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6" aria-label="Indicadores do fechamento">
        <KpiCard titulo="Alunos exibidos" valor={kpis.alunos} legenda="nas turmas filtradas" icon={UsersRound} />
        <KpiCard titulo="Todas as médias atingidas" valor={kpis.todas} legenda="sem pendência ou nota baixa" icon={CheckCircle2} tom="success" />
        <KpiCard titulo="Fechamento pendente" valor={kpis.pendentes} legenda="alunos com lançamentos em aberto" icon={Clock3} tom="warning" />
        <KpiCard titulo="Provas finais pendentes" valor={kpis.provas} legenda="alunos aguardando registro" icon={BookOpen} tom="warning" />
        <KpiCard titulo="Abaixo da média" valor={kpis.abaixo} legenda="matérias com conceito menor que 5" icon={TrendingDown} tom="danger" />
        <KpiCard titulo="Reprovados por nota" valor={escopoParcialDemo ? "—" : kpis.reprovados} legenda="conforme critérios demonstrativos" icon={UserRoundX} tom={kpis.reprovados > 0 ? "danger" : undefined} />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 text-xs" style={{ boxShadow: "var(--shadow-card)" }}>
        <p className="text-[var(--text-secondary)]"><strong className="text-[var(--text-primary)]">{alunosFiltrados.length}</strong> aluno{alunosFiltrados.length === 1 ? "" : "s"} exibido{alunosFiltrados.length === 1 ? "" : "s"} em <strong className="text-[var(--text-primary)]">{grupos.length}</strong> turma{grupos.length === 1 ? "" : "s"}</p>
        <button type="button" onClick={limparFiltros} disabled={filtrosAtivos === 0} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold text-[var(--text-link)] hover:bg-[var(--bg-card-hover)] disabled:cursor-not-allowed disabled:opacity-40"><X size={14} />Limpar filtros</button>
      </div>

      {grupos.length > 0 ? (
        <div className="flex flex-col gap-4">
          {grupos.map((grupo) => <MatrizTurma key={grupo.nome} turma={grupo.nome} alunos={grupo.alunos} aoSelecionar={setAlunoSelecionado} />)}
        </div>
      ) : (
        <section className="flex flex-col items-center gap-3 rounded-2xl px-5 py-12 text-center" style={cardStyle}>
          <span className="grid size-12 place-items-center rounded-2xl bg-[var(--bg-card-hover)] text-[var(--text-secondary)]"><Search size={20} /></span>
          <h2 className="text-base font-bold">Nenhum aluno encontrado</h2>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">Não encontramos alunos com essa busca ou combinação de filtros.</p>
          <button type="button" onClick={limparFiltros} className="mt-1 rounded-xl px-4 py-2.5 text-sm font-bold text-white" style={{ background: "var(--brand-primary-solid)" }}>Limpar filtros</button>
        </section>
      )}

      <p className="flex items-center justify-center gap-1.5 pb-2 text-center text-[10px] text-[var(--text-secondary)]"><ShieldCheck size={13} />Esta é uma prévia de interface com dados fictícios; filtros, CSV e boletim operam somente neste navegador.</p>
      <BoletimModal aluno={alunoSelecionado} aoFechar={() => setAlunoSelecionado(null)} />
    </main>
  );
}
