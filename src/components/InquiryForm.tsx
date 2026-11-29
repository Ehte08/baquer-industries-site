import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { ArrowLeft, Check } from "lucide-react";
import { contact } from "@/content/projects";
import { steps, TOTAL_STEPS } from "@/content/inquiry";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type SendState = "idle" | "sending" | "success" | "error";
type Answers = Record<string, string>;

const STORAGE_KEY = "baquer-inquiry-v1";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClasses =
  "w-full rounded-[4px] border border-hairline bg-canvas px-xs py-[13px] text-body-md " +
  "text-ink placeholder:text-muted-soft focus:border-ink/50 focus:outline-none";

/** Build a prefilled mail draft so a failed send never costs the visitor their work. */
function mailtoFallback(answers: Answers): string {
  const subject = `Project inquiry from ${answers.name || "the website"}`;
  const body = [
    answers.project && `What: ${answers.project}`,
    answers.timeline && `When: ${answers.timeline}`,
    answers.budget && `Budget: ${answers.budget}`,
    answers.company && `Company: ${answers.company}`,
    answers.detail && `\n${answers.detail}`,
  ]
    .filter(Boolean)
    .join("\n");
  return `mailto:${contact.email}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;
}

/**
 * The inquiry flow, built as a four step state machine.
 *
 * Three clickable questions, then contact details. Asking easy questions
 * first and the email address last is the whole point. A visitor who has
 * already answered three questions is far more likely to finish than one
 * handed a blank message box and asked to write a paragraph to a stranger.
 *
 * Answers are written to localStorage as they go, so someone who gets
 * interrupted can come back and pick up where they left off.
 */
export function InquiryForm() {
  const id = useId(); // the form mounts twice: inline on desktop, inside the mobile dialog
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [state, setState] = useState<SendState>("idle");
  const [fieldError, setFieldError] = useState<string | null>(null);
  /** Only an instance the visitor has actually used may write to storage.
   *  Otherwise the hidden second copy overwrites the real one with step 0. */
  const touched = useRef(false);
  const headingRef = useRef<HTMLParagraphElement>(null);
  const restored = useRef(false);

  // Restore an interrupted session once, on mount.
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as { step: number; answers: Answers };
      if (saved && typeof saved.step === "number" && saved.answers) {
        setAnswers(saved.answers);
        setStep(Math.min(saved.step, TOTAL_STEPS - 1));
      }
    } catch {
      /* private mode or blocked storage. The form works fine without it. */
    }
  }, []);

  // A service card picked up in the Services section answers step one, so
  // the visitor arrives at the form already one question in. Deliberately
  // never overwrites an answer they gave themselves: someone who worked
  // through the flow and then tapped a card on the way past should not find
  // their own answer replaced.
  const pickedService = useAppStore((s) => s.pickedService);
  useEffect(() => {
    if (!pickedService) return;
    setAnswers((prev) =>
      prev.project ? prev : { ...prev, project: pickedService },
    );
    setStep((prev) => (prev === 0 ? 1 : prev));
  }, [pickedService]);

  const persist = useCallback((nextStep: number, nextAnswers: Answers) => {
    if (!touched.current) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ step: nextStep, answers: nextAnswers }),
      );
    } catch {
      /* non-fatal */
    }
  }, []);

  // One place that saves, so no handler can forget to and none can race.
  useEffect(() => {
    persist(step, answers);
  }, [step, answers, persist]);

  // Move screen reader focus to the new question when the step changes.
  useEffect(() => {
    if (touched.current) headingRef.current?.focus();
  }, [step]);

  const choose = (key: string, value: string) => {
    touched.current = true;
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setStep((prev) => prev + 1);
  };

  const back = () => {
    touched.current = true;
    setStep((prev) => Math.max(0, prev - 1));
    setFieldError(null);
  };

  const setField = (key: string, value: string) => {
    touched.current = true;
    // Functional form matters here: autofill can set name and email in the
    // same tick, and building from a captured `answers` would drop one.
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return; // a double click must not send twice

    const form = e.currentTarget;
    if (new FormData(form).get("botcheck")) return; // honeypot

    const name = (answers.name || "").trim();
    const email = (answers.email || "").trim();
    if (!name) {
      setFieldError("Please add your name.");
      return;
    }
    if (!EMAIL_RE.test(email)) {
      setFieldError("That email address doesn't look right.");
      return;
    }
    setFieldError(null);

    const key = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;
    // A missing key means the deployment is misconfigured. Fail visibly.
    // A silent fallback is how inquiries disappear for months unnoticed.
    if (!key) {
      setState("error");
      return;
    }

    setState("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: key,
          subject: `New project inquiry from ${name}`,
          name,
          email,
          company: answers.company || "",
          project: answers.project || "",
          timeline: answers.timeline || "",
          budget: answers.budget || "",
          detail: answers.detail || "",
          marketing_consent: answers.marketing === "yes" ? "yes" : "no",
        }),
      });
      const json = await res.json().catch(() => ({ success: false }));
      if (!res.ok || !json.success) throw new Error("send failed");
      setState("success");
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* non-fatal */
      }
    } catch {
      setState("error");
    }
  };

  if (state === "success") {
    return (
      <div className="border border-hairline bg-canvas-elevated/40 p-md" role="status">
        <Check className="h-6 w-6 text-success" aria-hidden="true" />
        <p className="mt-xs text-display-md text-ink">Got it. Talk soon.</p>
        <p className="mt-xxs max-w-[40ch] text-body-md text-body">
          Your inquiry is in. You'll hear back from Ehteshaam himself, usually
          within a day.
        </p>
      </div>
    );
  }

  const isDetails = step >= steps.length;
  const current = isDetails ? null : steps[step];

  return (
    // noValidate: we validate in onSubmit so we control the wording and
    // the live region. Leaving native validation on means the browser
    // blocks submit first and tries to focus a control it cannot always
    // reach, which is the "invalid form control is not focusable" error.
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label="Project inquiry"
      className="flex flex-col"
    >
      <input
        type="checkbox"
        name="botcheck"
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      {/* Progress, as countable steps rather than a bar.
          A bar says roughly how far along you are. Ticked steps say what you
          have already finished, which makes what is left feel smaller. On the
          one component that brings in work, that is worth the extra markup.

          Filled red = done, outlined red = you are here, grey = still ahead. */}
      <div className="mb-sm flex items-center" aria-hidden="true">
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => {
          const done = i < step;
          const current = i === step;
          return (
            <Fragment key={i}>
              {i > 0 && (
                <span
                  className={cn(
                    "h-px flex-1 transition-colors duration-500",
                    done || current ? "bg-brand" : "bg-hairline",
                  )}
                />
              )}
              <span
                className={cn(
                  "grid h-7 w-7 shrink-0 place-items-center rounded-full border text-caption-upper tabular-nums transition-colors duration-300",
                  done && "border-brand bg-brand text-ink",
                  current && "border-brand text-brand",
                  !done && !current && "border-hairline text-muted-soft",
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
            </Fragment>
          );
        })}
      </div>
      <p className="sr-only" role="status">
        Step {step + 1} of {TOTAL_STEPS}
      </p>

      <p
        ref={headingRef}
        tabIndex={-1}
        className="text-display-md leading-[1.25] text-ink outline-none"
      >
        {current ? current.question : "Where do we send the quote?"}
      </p>
      {(current?.sub || isDetails) && (
        <p className="mt-xxs max-w-[44ch] text-body-md text-body">
          {current?.sub ??
            "Last step. No newsletter, no auto-responder. Just a reply from a person."}
        </p>
      )}

      <div className="mt-sm flex flex-col gap-xxs">
        {current ? (
          current.choices.map((choice) => {
            const selected = answers[current.key] === choice.value;
            return (
              <button
                key={choice.value}
                type="button"
                onClick={() => choose(current.key, choice.value)}
                className={cn(
                  "border px-xs py-[14px] text-left transition-colors duration-200",
                  selected
                    ? "border-brand bg-brand/10"
                    : "border-hairline hover:border-ink/40 hover:bg-canvas-elevated/40",
                )}
              >
                <span className="block text-title-sm text-ink">{choice.value}</span>
                {choice.hint && (
                  <span className="mt-[2px] block text-caption text-muted-soft">
                    {choice.hint}
                  </span>
                )}
              </button>
            );
          })
        ) : (
          <>
            <div className="grid grid-cols-1 gap-xxs sm:grid-cols-2">
              <div>
                <label className="sr-only" htmlFor={`${id}-name`}>Your name</label>
                <input
                  id={`${id}-name`}
                  name="name"
                  autoComplete="name"
                  placeholder="Your name"
                  value={answers.name || ""}
                  onChange={(e) => setField("name", e.target.value)}
                  className={inputClasses}
                />
              </div>
              <div>
                <label className="sr-only" htmlFor={`${id}-company`}>Company (optional)</label>
                <input
                  id={`${id}-company`}
                  name="company"
                  autoComplete="organization"
                  placeholder="Company (optional)"
                  value={answers.company || ""}
                  onChange={(e) => setField("company", e.target.value)}
                  className={inputClasses}
                />
              </div>
            </div>
            <label className="sr-only" htmlFor={`${id}-email`}>Email address</label>
            <input
              id={`${id}-email`}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="Email address"
              value={answers.email || ""}
              onChange={(e) => setField("email", e.target.value)}
              className={inputClasses}
            />
            <label className="sr-only" htmlFor={`${id}-detail`}>Anything else (optional)</label>
            <textarea
              id={`${id}-detail`}
              name="detail"
              rows={3}
              placeholder="Anything else? (optional)"
              value={answers.detail || ""}
              onChange={(e) => setField("detail", e.target.value)}
              className={inputClasses}
            />

            {/* Unticked by default and never required. Consent that is
                pre-ticked or forced is not consent, and this is the part
                that actually carries risk for him. */}
            <label className="mt-xxs flex cursor-pointer items-start gap-xs text-body-sm text-body">
              <input
                type="checkbox"
                name="marketing"
                checked={answers.marketing === "yes"}
                onChange={(e) => setField("marketing", e.target.checked ? "yes" : "")}
                className="mt-[3px] h-[14px] w-[14px] shrink-0 accent-brand"
              />
              <span>
                Send me the occasional email or text about services and offers.
                Optional, and you can stop any time. See the{" "}
                <a
                  href="/privacy.html"
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink underline underline-offset-2"
                >
                  privacy policy
                </a>
                .
              </span>
            </label>
          </>
        )}
      </div>

      <div className="mt-sm flex flex-wrap items-center gap-xs">
        {step > 0 && (
          <button
            type="button"
            onClick={back}
            className="inline-flex items-center gap-xxs text-caption-upper uppercase text-muted-soft transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back
          </button>
        )}
        {isDetails && (
          <button
            type="submit"
            disabled={state === "sending"}
            className="ml-auto select-none bg-brand px-md py-[15px] text-button uppercase text-ink transition-colors duration-300 hover:bg-brand-active disabled:opacity-60"
          >
            {state === "sending" ? "Sending..." : "Send it"}
          </button>
        )}
      </div>

      {/* Errors are loud, and never cost the visitor their answers. */}
      <div aria-live="polite" className="mt-xs empty:mt-0">
        {fieldError && <p className="text-body-sm text-warning">{fieldError}</p>}
        {state === "error" && (
          <p className="text-body-sm text-warning">
            That didn't go through.{" "}
            <a href={mailtoFallback(answers)} className="text-ink underline">
              Send it as an email instead
            </a>
            , your answers are already filled in. Or write to{" "}
            <span className="text-ink">{contact.email}</span>.
          </p>
        )}
      </div>
    </form>
  );
}
