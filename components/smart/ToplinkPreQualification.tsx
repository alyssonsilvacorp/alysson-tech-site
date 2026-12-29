"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { leadWhatsApp, normalizeAnswer, SKIPPED, type LeadCategory } from "./toplink-prequalification";
import styles from "./ToplinkPreQualification.module.css";

type Props = {
  phone: string;
  contactName: string;
  categories: readonly LeadCategory[];
  triggerClassName?: string;
};

function CategoryIcon({ icon }: { icon: NonNullable<LeadCategory["icon"]> }) {
  return <svg className={styles.triggerIconDrawing} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {icon === "home" && <><path d="M3 10.2 12 3l9 7.2M5.5 9v11h13V9M10 20v-6h4v6"/><path d="M8.4 11.5h1.2m4.8 0h1.2"/></>}
    {icon === "car" && <><path d="m4 10 2-5h12l2 5M4 10h16l1 3v5H3v-5l1-3ZM5 18v2m14-2v2M6 14h2m8 0h2M10 17h4"/><path d="M2.4 9.5H4m16 0h1.6"/></>}
    {icon === "motorcycle" && <><circle cx="5.1" cy="17.2" r="3.8"/><circle cx="19" cy="17.2" r="3.8"/><path d="m5.1 17.2 4.9-6.8 4 6.8h-4.5m5.5-8.6 4 8.6M14.8 8.6l-1.3-3h3.2M3.8 10.4H10l2.2-2.3h2.6M10 10.4l4.2 1.1"/></>}
    {icon === "sparkles" && <><path d="M12 3.5c.8 4.6 3 6.8 7.5 7.5-4.5.8-6.7 3-7.5 7.5-.8-4.5-3-6.7-7.5-7.5 4.5-.7 6.7-2.9 7.5-7.5Z"/><path d="M19.5 3v5M17 5.5h5M5 17v4m-2-2h4"/></>}
  </svg>;
}

export default function ToplinkPreQualification({ phone, contactName, categories, triggerClassName }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [category, setCategory] = useState<LeadCategory | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const question = category?.questions[step];
  const review = category !== null && step === category.questions.length;

  useEffect(() => {
    if (category) headingRef.current?.focus();
  }, [category, step]);

  function open(next: LeadCategory, trigger: HTMLButtonElement) {
    triggerRef.current = trigger;
    setCategory(next);
    setStep(0);
    setAnswers({});
    setDraft("");
    setError("");
    dialogRef.current?.showModal();
  }
  function reset() {
    setCategory(null);
    setAnswers({});
    setDraft("");
    setStep(0);
    setError("");
    triggerRef.current?.focus();
  }
  function advance(value: string) {
    if (!question || !category) return;
    const next = { ...answers, [question.id]: value };
    const nextQuestion = category.questions[step + 1];
    const previous = nextQuestion ? next[nextQuestion.id] : "";
    setAnswers(next);
    setDraft(previous && previous !== SKIPPED ? previous : "");
    setError("");
    setStep(step + 1);
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question) return;
    const value = normalizeAnswer(question, draft);
    if (value === null) {
      setError(question.kind === "money" ? "Informe um valor válido em reais (ex.: 15.000 ou 500,50)." : "Selecione ou informe uma resposta, ou escolha Ainda não sei.");
      return;
    }
    advance(value);
  }
  function back() {
    if (!category || step === 0) return;
    const previous = category.questions[step - 1];
    const saved = answers[previous.id];
    setDraft(saved && saved !== SKIPPED ? saved : "");
    setError("");
    setStep(step - 1);
  }
  const destination = category ? leadWhatsApp(phone, contactName, category, answers) : null;
  const validPhone = /^55\d{10,11}$/.test(phone.replace(/\D/g, ""));
  if (!validPhone) return null;

  return <>
    {categories.map(item => <button type="button" key={item.id} className={triggerClassName || styles.defaultTrigger} onClick={event => open(item, event.currentTarget)}>
      {item.icon ? <span className={styles.triggerLabel}><span className={styles.triggerIcon} aria-hidden="true"><CategoryIcon icon={item.icon}/></span><span>{item.label}</span></span> : item.label}<span aria-hidden="true">›</span>
    </button>)}
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="toplink-intake-title" aria-describedby="toplink-intake-description" onClose={reset}>
      {category && <>
        <div className={styles.top}>
          <span className={styles.category}>{category.interest}</span>
          <button type="button" className={styles.close} aria-label="Fechar pré-atendimento" onClick={() => dialogRef.current?.close()}>×</button>
        </div>
        <div className={styles.progress} role="progressbar" aria-label="Progresso do pré-atendimento" aria-valuemin={0} aria-valuemax={category.questions.length} aria-valuenow={step}>
          <span style={{ width: `${step / category.questions.length * 100}%` }} />
        </div>
        {question && !review ? <form onSubmit={submit} className={styles.form}>
          <p className={styles.eyebrow} id="toplink-intake-description">Pergunta {step + 1} de {category.questions.length}</p>
          <h2 ref={headingRef} tabIndex={-1} id="toplink-intake-title" className={styles.heading}>{question.prompt}</h2>
          {question.kind === "choice" ? <fieldset className={styles.choices} aria-labelledby="toplink-intake-title">
            {question.options?.map(option => <label key={option} className={styles.choice}>
              <input type="radio" name={question.id} value={option} checked={draft === option} onChange={() => { setDraft(option); setError(""); }} />
              <span>{option}</span>
            </label>)}
          </fieldset> : <div className={styles.field}>
            {question.kind === "money" && <label htmlFor="toplink-intake-answer">Valor em reais (R$)</label>}
            <input id="toplink-intake-answer" aria-label={question.kind === "money" ? "Valor em reais" : question.prompt} aria-invalid={!!error} aria-describedby={error ? "toplink-intake-error" : undefined} type="text" inputMode={question.kind === "money" ? "decimal" : "text"} autoComplete="off" maxLength={question.kind === "money" ? 25 : 160} placeholder={question.placeholder || "Sua resposta"} value={draft} onChange={event => { setDraft(event.target.value); setError(""); }} />
          </div>}
          {error && <p id="toplink-intake-error" role="alert" className={styles.error}>{error}</p>}
          <div className={styles.actions}>
            <button type="submit" className={styles.primary}>Continuar <span aria-hidden="true">›</span></button>
            <button type="button" className={styles.secondary} onClick={() => advance(SKIPPED)}>Ainda não sei</button>
            {step > 0 && <button type="button" className={styles.back} onClick={back}>Voltar</button>}
          </div>
        </form> : <div className={styles.form}>
          <p className={styles.eyebrow} id="toplink-intake-description">Confira antes de enviar</p>
          <h2 id="toplink-intake-title" className={styles.heading} ref={headingRef} tabIndex={-1}>Vamos conversar sobre sua conquista?</h2>
          <dl className={styles.summary}>
            {category.questions.map(q => <div key={q.id}><dt>{q.summary}</dt><dd>{answers[q.id] || SKIPPED}</dd></div>)}
          </dl>
          <p className={styles.note}>Suas respostas serão incluídas na mensagem do WhatsApp. Nenhum dado é armazenado pelo TopLink.</p>
          <div className={styles.actions}>
            {destination && <a className={styles.primary} href={destination} target="_blank" rel="noopener noreferrer">Conversar pelo WhatsApp <span aria-hidden="true">›</span></a>}
            <button type="button" className={styles.back} onClick={back}>Voltar e editar</button>
          </div>
        </div>}
      </>}
    </dialog>
  </>;
}
