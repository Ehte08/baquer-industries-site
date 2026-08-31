import { useId, useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { Check, Copy, X } from "lucide-react";
import { gsap, lenis, ScrollTrigger } from "@/lib/scroll";
import { contact, services } from "@/content/projects";
import { MagneticButton } from "@/components/MagneticButton";
import { SelectField } from "@/components/SelectField";

type SendState = "idle" | "sending" | "success" | "error";

const inputClasses =
  "w-full rounded-[4px] border border-hairline bg-canvas px-xs py-[13px] text-body-md text-ink placeholder:text-muted-soft focus:border-ink/50 focus:outline-none";

/**
 * Contact mega-footer — the destination of the whole scroll journey.
 * Rendered as a fixed full-viewport layer beneath the page (curtain
 * reveal): the content wrapper scrolls away and this is what's underneath.
 * Semi-transparent over the WebGL canvas so the glass mark drifts back in
 * behind the headline. On mobile the inquiry form lives in a modal dialog
 * instead of inline — the curtain layer is too cramped for a form there.
 */
export function ContactFooter() {
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    // The footer is a fixed full-viewport layer and the content above it is
    // semi-transparent, so visibility alone would let it bleed through the
    // sections still on screen. Instead, clip it to the strip the end-spacer
    // has actually revealed: the curtain scrolls up, the clip follows.
    const el = rootRef.current;
    if (!el) return;
    gsap.set(el, { clipPath: "inset(100% 0% 0% 0%)", pointerEvents: "none" });
    const apply = (progress: number) =>
      gsap.set(el, {
        clipPath: `inset(${(1 - progress) * 100}% 0% 0% 0%)`,
        pointerEvents: progress > 0.001 ? "auto" : "none",
      });
    const st = ScrollTrigger.create({
      trigger: "#end-spacer",
      start: "top bottom",
      end: "bottom bottom",
      onUpdate: (self) => apply(self.progress),
      onLeaveBack: () => apply(0),
    });
    return () => st.kill();
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — the mailto link still works */
    }
  };

  return (
    <footer
      id="contact"
      ref={rootRef}
      className="fixed inset-x-0 bottom-0 z-[5] flex h-svh flex-col justify-between bg-gradient-to-b from-[#181818f2] to-[#181818cc] px-xs pb-[calc(84px+env(safe-area-inset-bottom))] pt-super md:px-lg md:pb-sm"
      aria-label="Contact"
    >
      <div className="grid max-w-[1280px] grid-cols-1 gap-xl lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 className="text-[44px] font-medium leading-[1.05] tracking-[-1px] text-ink md:text-[64px] md:tracking-[-1.3px] lg:text-display-mega">
            Have a project in mind?
          </h2>
          <p className="mt-sm max-w-[40ch] text-title-sm text-body">
            Tell us what you're building. You'll hear back from a person — not
            a form robot — within a day.
          </p>

          <div className="mt-lg flex flex-wrap items-center gap-sm">
            <button
              onClick={copyEmail}
              className="inline-flex items-center gap-xxs border-b border-ink/30 pb-xxxs text-title-sm text-ink transition-colors hover:border-brand"
            >
              {contact.email}
              {copied ? (
                <Check className="h-4 w-4 text-success" />
              ) : (
                <Copy className="h-4 w-4 text-muted-soft" />
              )}
            </button>
            <a
              href={contact.github}
              target="_blank"
              rel="noreferrer"
              className="text-nav-link uppercase text-body transition-colors hover:text-ink"
            >
              GitHub
            </a>
            {contact.linkedin && (
              <a
                href={contact.linkedin}
                target="_blank"
                rel="noreferrer"
                className="text-nav-link uppercase text-body transition-colors hover:text-ink"
              >
                LinkedIn
              </a>
            )}
          </div>

          <ContactDialogTrigger />
        </div>

        <div className="hidden md:block">
          <ContactForm />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-hairline pt-xs text-caption text-muted-soft">
        <span>© {new Date().getFullYear()} Baquer Industries</span>
        <span className="inline-flex items-center gap-xxs">
          <span className="h-[6px] w-[6px] rounded-full bg-success" />
          Taking projects — Q3 2026
        </span>
      </div>
    </footer>
  );
}

/**
 * Mobile-only entry point to the inquiry form: a CTA that opens the form in
 * a native modal <dialog>. The dialog renders in the browser top layer, so
 * it sits above the curtain footer, canvas, and nav without z-index games.
 */
function ContactDialogTrigger() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = () => {
    dialogRef.current?.showModal();
    lenis?.stop(); // freeze the page scroll behind the modal
  };
  const close = () => dialogRef.current?.close();

  // Clicks on the backdrop land on the <dialog> element itself.
  const onBackdropClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) close();
  };

  return (
    <div className="mt-lg md:hidden">
      <button
        onClick={open}
        className="inline-block select-none bg-brand px-md py-[15px] text-button uppercase text-ink transition-colors duration-300 active:bg-brand-active"
      >
        Start a project
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => lenis?.start()}
        onClick={onBackdropClick}
        className="m-auto w-[calc(100vw-32px)] max-w-[480px] rounded-[8px] border border-hairline bg-canvas p-xs pt-sm text-ink shadow-[0_24px_80px_rgba(0,0,0,0.6)] backdrop:bg-black/60 backdrop:backdrop-blur-sm"
        aria-label="Project inquiry"
      >
        <div className="mb-sm flex items-start justify-between gap-sm">
          <div>
            <h3 className="text-display-lg text-ink">Start a project</h3>
            <p className="mt-xxs text-body-sm text-body">
              You'll hear back from a person within a day.
            </p>
          </div>
          <button
            onClick={close}
            aria-label="Close"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted-soft transition-colors active:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <ContactForm />
      </dialog>
    </div>
  );
}

/** The inquiry form itself — rendered inline on desktop, in a dialog on mobile. */
function ContactForm() {
  const [state, setState] = useState<SendState>("idle");
  // The form mounts twice (desktop inline + mobile dialog) — ids must differ.
  const id = useId();

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.botcheck) return; // honeypot

    const key = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;
    if (!key) {
      // No key configured yet — fall back to a prefilled mailto draft.
      const subject = encodeURIComponent(`Project inquiry — ${data.name}`);
      const body = encodeURIComponent(
        `${data.message}\n\nService: ${data.service}\nCompany: ${data.company}\nReply to: ${data.email}`,
      );
      window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
      return;
    }

    setState("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: key,
          subject: `New project inquiry from ${data.name}`,
          ...data,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setState("success");
        form.reset();
      } else {
        setState("error");
      }
    } catch {
      setState("error");
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-xs" aria-label="Project inquiry">
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
      <div className="grid grid-cols-1 gap-xs sm:grid-cols-2">
        <label className="sr-only" htmlFor={`${id}-name`}>Name</label>
        <input id={`${id}-name`} name="name" required placeholder="Name" className={inputClasses} />
        <label className="sr-only" htmlFor={`${id}-company`}>Company name</label>
        <input id={`${id}-company`} name="company" placeholder="Company name" className={inputClasses} />
      </div>
      <div className="grid grid-cols-1 gap-xs sm:grid-cols-2">
        <label className="sr-only" htmlFor={`${id}-email`}>Email</label>
        <input id={`${id}-email`} name="email" type="email" required placeholder="Email" className={inputClasses} />
        <SelectField
          name="service"
          label="Service"
          options={[...services.map((service) => service.name), "Not sure yet"]}
          defaultValue="Websites & landing pages"
          className={inputClasses}
        />
      </div>
      <label className="sr-only" htmlFor={`${id}-message`}>Message</label>
      <textarea
        id={`${id}-message`}
        name="message"
        required
        rows={4}
        placeholder="What are we building?"
        className={inputClasses}
      />
      <div className="flex items-center gap-sm">
        <MagneticButton type="submit" variant="primary">
          {state === "sending" ? "Sending…" : "Send it"}
        </MagneticButton>
        <span aria-live="polite" className="text-body-sm">
          {state === "success" && (
            <span className="text-success">Received — talk soon.</span>
          )}
          {state === "error" && (
            <span className="text-warning">
              Something stalled — email us directly instead.
            </span>
          )}
        </span>
      </div>
    </form>
  );
}
