import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerFn } from "@tanstack/react-start";
import { contactSchema, type ContactInput } from "@/lib/contact-schema";
import { submitContact } from "@/lib/contact.functions";
import { Github, Linkedin, Loader2, Mail, MapPin, Send } from "lucide-react";
import { personalInfo } from "@/data/portfolio";
import { useSiteProfile } from "@/hooks/use-portfolio";
import { Reveal, Section, SectionEyebrow } from "./_shared";

type FormData = ContactInput;

export function Contact() {
  const profile = useSiteProfile();
  const email = profile?.email || personalInfo.email;
  const githubUrl = profile?.github_url || personalInfo.githubUrl;
  const linkedinUrl = profile?.linkedin_url || personalInfo.linkedinUrl;
  const githubHandle = profile?.github_handle || personalInfo.github;
  const linkedinHandle = profile?.linkedin_handle || personalInfo.linkedin;
  const location = profile?.location || personalInfo.location;
  const [sent, setSent] = useState(false);
  const [delivered, setDelivered] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submitting = useRef(false);
  const saveContact = useServerFn(submitContact);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(contactSchema), defaultValues: { website: "" } });

  const onSubmit = async (data: FormData) => {
    if (submitting.current) return;
    submitting.current = true;
    setSent(false);
    setSubmitError(null);
    try {
      const result = await saveContact({ data });
      if (!result.ok) {
        setSubmitError(result.error || "Your message could not be saved. Please try again.");
        return;
      }
      setSent(true);
      setDelivered(result.delivered === true);
      reset();
    } catch {
      setSubmitError("Your message could not be saved. Please check your connection and try again.");
    } finally {
      submitting.current = false;
    }
  };

  const inputClass =
    "w-full rounded-xl bg-elevated border border-border text-foreground placeholder:text-text-muted px-3.5 py-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-colors";

  return (
    <Section id="contact">
      <div className="grid lg:grid-cols-2 gap-12">
        <Reveal className="space-y-6">
          <SectionEyebrow>Contact</SectionEyebrow>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-foreground">
            Let's Work <span className="text-gradient">Together.</span>
          </h2>
          <p className="text-text-secondary leading-relaxed">
            I'm currently open to full-time Software Engineering, Web Development, and IT
            roles. Reach out — I respond within 24 hours.
          </p>

          <div className="space-y-3 pt-2">
            <ContactRow icon={<Mail className="h-5 w-5" />} label="Email" value={email} href={`mailto:${email}`} />
            <ContactRow icon={<Linkedin className="h-5 w-5" />} label="LinkedIn" value={linkedinHandle} href={linkedinUrl} />
            <ContactRow icon={<Github className="h-5 w-5" />} label="GitHub" value={githubHandle} href={githubUrl} />
            <ContactRow icon={<WhatsAppIcon />} label="Phone / WhatsApp" value="+961 79 317 242" href="https://wa.me/96179317242" external />
            <ContactRow icon={<MapPin className="h-5 w-5" />} label="Location" value={location} />
          </div>

          <div className="flex items-center gap-3 pt-4">
            {[
              { icon: Github, href: githubUrl, label: "GitHub" },
              { icon: Linkedin, href: linkedinUrl, label: "LinkedIn" },
              { icon: Mail, href: `mailto:${email}`, label: "Email" },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-text-secondary hover:bg-primary/10 hover:border-primary hover:text-primary transition-colors"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </Reveal>


        <Reveal delay={0.15}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-4"
            noValidate
          >
            <div hidden aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
            </div>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1.5">
                Full Name
              </label>
              <input
                id="name"
                maxLength={100}
                type="text"
                placeholder="Jane Doe"
                {...register("name")}
                className={inputClass}
              />
              {errors.name && (
                <p className="mt-1.5 text-sm text-red-400">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
                Email Address
              </label>
              <input
                id="email"
                maxLength={255}
                type="email"
                placeholder="you@company.com"
                {...register("email")}
                className={inputClass}
              />
              {errors.email && (
                <p className="mt-1.5 text-sm text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-foreground mb-1.5">
                Subject
              </label>
              <input
                id="subject"
                maxLength={200}
                type="text"
                placeholder="Opportunity at Acme Corp"
                {...register("subject")}
                className={inputClass}
              />
              {errors.subject && (
                <p className="mt-1.5 text-sm text-red-400">{errors.subject.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-foreground mb-1.5">
                Message
              </label>
              <textarea
                id="message"
                maxLength={5000}
                rows={5}
                placeholder="Tell me a bit about the role and team…"
                {...register("message")}
                className={`${inputClass} resize-y min-h-32`}
              />
              {errors.message && (
                <p className="mt-1.5 text-sm text-red-400">{errors.message.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-brand px-5 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(124,58,237,0.7)] disabled:opacity-70 transition-transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-primary/70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" /> Send Message
                </>
              )}
            </button>

            {sent && (
              <p role="status" className="text-sm text-success text-center">
                {delivered ? "Your message has been sent successfully! I'll get back to you soon." : "Thanks! Your message has been received."}
              </p>
            )}
            {submitError && <p role="alert" className="text-sm text-destructive text-center">{submitError}</p>}
          </form>
        </Reveal>
      </div>
    </Section>
  );
}

function ContactRow({
  icon,
  label,
  value,
  href,
  external,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
  external?: boolean;
}) {
  const Inner = (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-surface px-4 py-3 transition-colors hover:border-primary/40">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </span>
      <div className="min-w-0">
        <div className="text-xs font-mono uppercase tracking-wider text-text-muted">
          {label}
        </div>
        <div className="text-sm text-foreground truncate">{value}</div>
      </div>
    </div>
  );
  return href ? (
    <a href={href} className="block" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {Inner}
    </a>
  ) : (
    Inner
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.47 9.48-9.47a9.4 9.4 0 0 1 6.7 2.78 9.4 9.4 0 0 1 2.77 6.7c0 5.22-4.25 9.46-9.47 9.46m8.06-17.53A11.32 11.32 0 0 0 12.04.63C5.76.63.65 5.74.65 12.02c0 2.01.52 3.97 1.52 5.69L.55 23.63l6.05-1.59a11.37 11.37 0 0 0 5.44 1.39h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.19-5.9-3.34-8.06" />
    </svg>
  );
}
