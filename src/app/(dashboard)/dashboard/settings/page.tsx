import { SessionsCard, UpdateNameCard } from "@daveyplate/better-auth-ui";

const authCardClassNames = {
  base: "rounded-[14px] border border-border/80 bg-card shadow-none",
  header: "px-5 pt-5 pb-3",
  title: "text-[15px] font-semibold tracking-[-0.01em] text-foreground",
  description: "text-[13px] text-muted-foreground",
  content: "px-5 pb-5",
  footer:
    "border-t border-border/70 bg-muted/30 px-5 py-3.5 text-[12.5px] text-muted-foreground rounded-b-[14px]",
  button: "rounded-[8px] text-[13px] font-medium h-8.5",
  primaryButton:
    "btn-tactile-primary button-press-motion rounded-[8px] text-[13px] font-medium h-8.5 px-3.5",
  secondaryButton:
    "btn-tactile-outline button-press-motion rounded-[8px] text-[13px] font-medium h-8.5 px-3.5",
  outlineButton:
    "btn-tactile-outline button-press-motion rounded-[8px] text-[13px] font-medium h-8.5 px-3.5",
  destructiveButton:
    "button-press-motion rounded-[8px] text-[13px] font-medium h-8.5 px-3.5 bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600",
  dialog: {
    content: "rounded-[16px] border border-border/80 bg-card shadow-lg",
    header: "space-y-1.5",
    footer: "gap-2",
  },
  input: "rounded-[8px] h-9 text-[13.5px] bg-background border-border/80",
};

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-[920px] space-y-10 px-4 py-7 sm:px-6 md:py-9">
      <header className="space-y-1">
        <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-foreground">
          Settings
        </h1>
        <p className="text-[14px] text-muted-foreground">
          Manage your profile and active sessions.
        </p>
      </header>

      <section className="grid gap-5 md:grid-cols-[200px_minmax(0,1fr)] md:gap-8">
        <div className="space-y-1 pt-1">
          <h2 className="text-[14px] font-semibold text-foreground">Profile</h2>
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            Your display name shown across your workspace.
          </p>
        </div>
        <div className="min-w-0 space-y-4">
          <UpdateNameCard classNames={authCardClassNames} />
        </div>
      </section>

      <div className="border-t border-border/70" />

      <section className="grid gap-5 md:grid-cols-[200px_minmax(0,1fr)] md:gap-8">
        <div className="space-y-1 pt-1">
          <h2 className="text-[14px] font-semibold text-foreground">
            Security
          </h2>
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            Review signed-in devices and revoke sessions you do not recognize.
          </p>
        </div>
        <div className="min-w-0 space-y-4">
          <SessionsCard classNames={authCardClassNames} />
        </div>
      </section>
    </div>
  );
}
