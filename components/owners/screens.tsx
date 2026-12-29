import { Check, Droplets, Lightbulb, Plus, Wrench } from "lucide-react";

const tones = {
  open: "bg-[#f8f0d9] text-[#80600f]",
  busy: "bg-[#e7eff3] text-[#325870]",
  done: "bg-[#e9f2ec] text-[#2f6347]",
} as const;

export function Status({ tone, children }: { tone: keyof typeof tones; children: string }) {
  return (
    <span className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

function Task({ icon: Icon, title, meta, tone, status }: {
  icon: typeof Wrench; title: string; meta: string; tone: keyof typeof tones; status: string;
}) {
  return (
    <div className="rounded-[14px] border border-hairline bg-surface p-3">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-pine-50 text-pine-600">
          <Icon className="h-4 w-4" strokeWidth={1.6} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-ink">{title}</span>
          <span className="block text-[11px] text-muted">{meta}</span>
        </span>
        <Status tone={tone}>{status}</Status>
      </div>
    </div>
  );
}

const Label = ({ children }: { children: string }) => (
  <p className="mt-1 text-[12px] font-medium text-muted">{children}</p>
);

/** The owner's view: what is open, what it cost, nothing else. */
export function OwnerScreen() {
  return (
    <div className="flex h-full flex-col gap-3 px-4 pb-4 pt-10 text-left">
      <div className="pt-2">
        <p className="text-[12px] text-muted">Your building</p>
        <p className="font-display text-2xl leading-tight text-ink">
          All in hand today<span className="text-clay-500">.</span>
        </p>
      </div>
      <div className="rounded-[14px] bg-pine-700 p-4 text-stone-50">
        <span className="block text-[12px] text-pine-100">Expenses this month</span>
        <span className="mono mt-1 block text-2xl">₹18,400</span>
        <div className="mt-3 flex h-12 items-end gap-1.5">
          {[62, 48, 80, 55, 70, 44].map((h, i) => (
            <span key={i} className={`flex-1 rounded-t-[3px] ${i === 5 ? "bg-clay-400" : "bg-pine-400"}`} style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
      <Label>Tasks</Label>
      <div className="flex flex-col gap-2.5">
        <Task icon={Droplets} title="Tap leak" meta="Flat 2B" tone="busy" status="In progress" />
        <Task icon={Lightbulb} title="Stair light" meta="First floor" tone="done" status="Done" />
        <Task icon={Wrench} title="Water tank" meta="Terrace" tone="open" status="This week" />
      </div>
    </div>
  );
}

export function CaretakerScreen() {
  return (
    <div className="flex h-full flex-col gap-3 px-4 pb-4 pt-10 text-left">
      <div className="pt-2">
        <p className="text-[12px] text-muted">Caretaker</p>
        <p className="font-display text-2xl leading-tight text-ink">
          Today&rsquo;s tasks<span className="text-clay-500">.</span>
        </p>
      </div>
      <div className="flex flex-col gap-2.5">
        <Task icon={Droplets} title="Tap leak" meta="Flat 2B" tone="busy" status="In progress" />
        <Task icon={Wrench} title="Water tank" meta="Terrace" tone="open" status="This week" />
        <Task icon={Lightbulb} title="Stair light" meta="First floor" tone="done" status="Done" />
      </div>
      <div className="mt-auto rounded-[14px] bg-pine-600 p-3.5 text-center text-[13px] font-medium text-stone-50">
        Mark tap leak as done
      </div>
    </div>
  );
}

const steps = [
  ["Reported", "Mon, 9:10 am", true],
  ["Caretaker has seen it", "Mon, 9:25 am", true],
  ["Being fixed", "Today", true],
  ["Done", "", false],
] as const;

export function TenantTimeline() {
  return (
    <ol className="flex flex-col">
      {steps.map(([title, when, done], i) => (
        <li key={title} className="flex gap-3">
          <span className="flex flex-col items-center">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full ${done ? "bg-pine-600 text-stone-50" : "border border-stone-300 bg-surface"}`}>
              {done && <Check className="h-3.5 w-3.5" strokeWidth={2.4} />}
            </span>
            {i < steps.length - 1 && <span className={`w-px flex-1 ${done ? "bg-pine-300" : "bg-stone-200"}`} />}
          </span>
          <span className={i < steps.length - 1 ? "pb-5" : ""}>
            <span className={`block text-[13px] font-medium leading-6 ${done ? "text-ink" : "text-muted"}`}>{title}</span>
            {when && <span className="block text-[11px] text-muted">{when}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function TenantScreen() {
  return (
    <div className="flex h-full flex-col gap-3 px-4 pb-4 pt-10 text-left">
      <div className="pt-2">
        <p className="text-[12px] text-muted">Tenant, flat 2B</p>
        <p className="font-display text-2xl leading-tight text-ink">
          Kitchen tap leaking<span className="text-clay-500">.</span>
        </p>
      </div>
      <div className="rounded-[14px] border border-hairline bg-surface p-4">
        <TenantTimeline />
      </div>
      <div className="mt-auto flex items-center justify-center gap-2 rounded-[14px] bg-pine-600 p-3.5 text-[13px] font-medium text-stone-50">
        <Plus className="h-4 w-4" strokeWidth={2} />
        Report a problem
      </div>
    </div>
  );
}
