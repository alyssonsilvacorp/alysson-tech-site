export type Question = {
  id: string;
  prompt: string;
  summary: string;
  kind: "choice" | "text" | "money";
  options?: readonly string[];
  placeholder?: string;
};
export type LeadCategory = {
  id: string;
  label: string;
  interest: string;
  icon?: "home" | "car" | "motorcycle" | "sparkles";
  questions: readonly Question[];
};
const value = (prompt: string): Question => ({
  id: "value", prompt, summary: "Valor pretendido", kind: "money", placeholder: "Ex.: 150.000",
});
const initial: Question = {
  id: "initial", prompt: "Qual valor inicial ficaria confortável para você?", summary: "Valor inicial disponível", kind: "money", placeholder: "Ex.: 5.000",
};
const monthly: Question = {
  id: "monthly", prompt: "Quanto gostaria de investir por mês?", summary: "Valor mensal desejado", kind: "money", placeholder: "Ex.: 800",
};
const condition: Question = {
  id: "condition", prompt: "Você prefere novo ou seminovo?", summary: "Preferência", kind: "choice", options: ["Novo", "Seminovo", "Aceito os dois"],
};
export const deboraCategories: readonly LeadCategory[] = [
  {
    id: "imovel", label: "Quero conquistar meu imóvel", interest: "Imóvel", icon: "home",
    questions: [
      { id: "property", prompt: "Qual tipo de imóvel você tem em mente?", summary: "Tipo de imóvel", kind: "choice", options: ["Casa", "Apartamento", "Terreno", "Outro"] },
      value("Qual valor aproximado do imóvel você procura?"),
      { id: "location", prompt: "Em qual cidade ou região?", summary: "Cidade ou região", kind: "text", placeholder: "Ex.: Maceió, Farol" },
      initial, monthly,
    ],
  },
  {
    id: "carro", label: "Quero conquistar meu carro", interest: "Carro", icon: "car",
    questions: [
      { id: "model", prompt: "Qual carro você tem em mente?", summary: "Modelo de carro", kind: "text", placeholder: "Ex.: Onix, Corolla ou ainda não definido" },
      condition, value("Até qual valor você pretende investir no carro?"), initial, monthly,
    ],
  },
  {
    id: "moto", label: "Quero conquistar minha moto", interest: "Moto", icon: "motorcycle",
    questions: [
      { id: "model", prompt: "Qual moto você tem em mente?", summary: "Modelo de moto", kind: "text", placeholder: "Ex.: CG 160, XRE ou ainda não definido" },
      condition, value("Até qual valor você pretende investir na moto?"), initial, monthly,
    ],
  },
  {
    id: "outras", label: "Conhecer outras modalidades", interest: "Outras modalidades", icon: "sparkles",
    questions: [
      { id: "goal", prompt: "Qual conquista você está planejando?", summary: "Objetivo", kind: "text", placeholder: "Ex.: serviços, reforma ou outro objetivo" },
      value("Qual valor de investimento você procura?"), monthly,
    ],
  },
];
export const SKIPPED = "A definir";

export function normalizeAnswer(question: Question, input: string): string | null {
  const clean = input.trim().replace(/\s+/g, " ");
  if (!clean || clean.length > 160) return null;
  if (question.kind === "choice") return question.options?.includes(clean) ? clean : null;
  if (question.kind === "text") return clean;
  const raw = clean.replace(/^R\$\s*/i, "").replace(/\s/g, "");
  // Accept Brazilian thousands separators and an optional decimal comma.
  if (!/^(?:\d{1,9}|\d{1,3}(?:\.\d{3}){1,2})(?:,\d{1,2})?$/.test(raw)) return null;
  const amount = Number(raw.replace(/\./g, "").replace(",", "."));
  if (!Number.isFinite(amount) || amount < 0 || amount > 999999999) return null;
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(amount);
}

export function leadWhatsApp(phone: string, name: string, category: LeadCategory, answers: Record<string, string>): string | null {
  const digits = phone.replace(/\D/g, "");
  if (!/^55\d{10,11}$/.test(digits)) return null;
  const lines = [
    `Olá, ${name}! Acessei o TopLink e gostaria de conversar sobre minha próxima conquista.`,
    "", `Interesse: ${category.interest}`,
    ...category.questions.map(q => `${q.summary}: ${answers[q.id] || SKIPPED}`),
    "", "Gostaria de conhecer as opções disponíveis e receber orientação sobre o atendimento.",
  ];
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join("\n"))}`;
}
