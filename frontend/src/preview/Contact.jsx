import { useRef, useState } from "react";
import { toast } from "sonner";
import { PERSON } from "@/data/content";
import { LINKS, mailtoLetter, post } from "@/components/Contact";
import { Section, primary, small } from "./ui";

const field =
  "w-full bg-transparent border border-ink px-3 py-2.5 font-body text-base placeholder:text-ink-soft focus:outline-none focus:border-azure focus:ring-1 focus:ring-azure";

export default function Contact() {
  const [status, setStatus] = useState("idle"); // idle | sending | sent
  const [problems, setProblems] = useState({});
  const started = useRef(0);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const f = new FormData(form);
    const get = (k) => (f.get(k) || "").toString().trim();
    const letter = {
      name: get("name"),
      email: get("email"),
      subject: get("subject") || "Message from your portfolio",
      body: get("body"),
      website: get("website"), // the trap: people never see this field
      elapsed: started.current ? Date.now() - started.current : 0,
    };
    setProblems({});
    setStatus("sending");
    const r = await post(letter);
    if (r.ok) {
      setStatus("sent");
      started.current = 0;
      return;
    }
    setStatus("idle");
    if (r.problems) {
      setProblems(r.problems);
      toast.error("Please check the marked fields.");
    } else if (r.fallback) {
      mailtoLetter(letter);
      toast("Opening your mail app with the message ready to send.");
    } else {
      toast.error("The message couldn't be sent. Please try again.");
    }
  };

  const input = (name, label, props) => {
    const Tag = props.rows ? "textarea" : "input";
    return (
      <label className="block">
        <span className="font-sans-np font-medium text-sm block mb-1.5">{label}</span>
        <Tag name={name} className={field} {...props} />
        {problems[name] && <span className="block font-sans-np text-[13px] text-azure mt-1" role="alert">{problems[name]}</span>}
      </label>
    );
  };

  return (
    <Section id="contact" kicker="Letters" title="Contact">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-14 gap-y-8">
        <dl className="divide-y divide-rule-light self-start">
          {LINKS.map((l) => (
            <div key={l.id} className="flex flex-wrap justify-between gap-x-4 py-3 first:pt-0">
              <dt className={small}>{l.id === "phone-link" ? "Phone" : l.label}</dt>
              <dd className="min-w-0">
                <a
                  href={l.href}
                  target={/^(mailto|tel)/.test(l.href) ? undefined : "_blank"}
                  rel="noreferrer"
                  className="font-body text-base break-words hover:text-azure transition-colors"
                >
                  {l.value}
                </a>
              </dd>
            </div>
          ))}
        </dl>
        {status === "sent" ? (
          <div role="status" className="self-start" data-testid="p-sent">
            <p className="font-heading font-bold text-2xl">Message sent. Thank you.</p>
            <p className="font-body text-base text-ink-soft mt-1">I'll reply to the address you gave.</p>
            <button type="button" onClick={() => setStatus("idle")} className={`${primary} mt-4`}>Send another</button>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            onFocus={() => { if (!started.current) started.current = Date.now(); }}
            className="relative space-y-4 border-2 border-ink bg-card p-4 sm:p-7 transition-shadow duration-300 hover:shadow-[8px_8px_0_var(--azure)]"
            aria-label={`Message ${PERSON.name}`}
          >
            <label className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
              Website
              <input name="website" type="text" tabIndex={-1} autoComplete="off" />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {input("name", "Name", { required: true, maxLength: 100, autoComplete: "name" })}
              {input("email", "Email", { type: "email", required: true, maxLength: 200, autoComplete: "email" })}
            </div>
            {input("subject", "Subject (optional)", { maxLength: 150 })}
            {input("body", "Message", { rows: 5, required: true, minLength: 10, maxLength: 5000 })}
            <button type="submit" disabled={status === "sending"} className={`${primary} max-sm:w-full disabled:opacity-60`}>
              {status === "sending" ? "Sending…" : "Send message"}
            </button>
          </form>
        )}
      </div>
    </Section>
  );
}
