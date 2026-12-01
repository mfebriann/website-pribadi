import type { ProjectItem } from "@/data/projects";
import { cn } from "@/lib/utils";

interface ProjectMockupProps {
  type: ProjectItem["mockupType"];
  size?: "card" | "detail";
}

export function ProjectMockup({ type, size = "card" }: ProjectMockupProps) {
  const isDetail = size === "detail";

  if (type === "rt10") {
    return (
      <div
        className={cn(
          "relative flex h-full w-full items-end justify-center gap-3 overflow-hidden bg-slate-100/90 px-4 pt-4 dark:bg-slate-900/70",
          isDetail && "gap-5 px-8 pt-8"
        )}
      >
        <div
          data-project-mockup-inner
          className={cn(
            "flex w-full items-end justify-center gap-3",
            isDetail && "gap-5"
          )}
        >
          {/* Left phone frame */}
        <div
          className={cn(
            "w-[44%] max-w-[156px] -rotate-3 translate-y-2 rounded-t-[20px] border-[3px] border-slate-800 bg-white p-2 shadow-md dark:border-slate-700 dark:bg-slate-950",
            isDetail && "max-w-[210px] rounded-t-[26px] border-[4px] p-3"
          )}
        >
          <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="rounded-xl bg-blue-600 p-2.5 text-white">
            <div className="text-[8px] font-medium opacity-80">RT 10 / RW 04</div>
            <div className="mt-0.5 text-[10px] font-bold">Kas Warga</div>
            <div className="mt-1.5 text-[11px] font-semibold">Rp 14.850.000</div>
          </div>
          <div className="mt-2 space-y-1.5">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1.5 dark:bg-slate-900">
              <div className="h-1.5 w-12 rounded bg-slate-300 dark:bg-slate-700" />
              <div className="h-1.5 w-6 rounded bg-emerald-500/70" />
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1.5 dark:bg-slate-900">
              <div className="h-1.5 w-14 rounded bg-slate-300 dark:bg-slate-700" />
              <div className="h-1.5 w-5 rounded bg-blue-500/70" />
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1.5 dark:bg-slate-900">
              <div className="h-1.5 w-10 rounded bg-slate-300 dark:bg-slate-700" />
              <div className="h-1.5 w-6 rounded bg-emerald-500/70" />
            </div>
          </div>
        </div>

        {/* Right phone frame */}
        <div
          className={cn(
            "w-[44%] max-w-[156px] rotate-3 translate-y-1 rounded-t-[20px] border-[3px] border-slate-800 bg-white p-2 shadow-md dark:border-slate-700 dark:bg-slate-950",
            isDetail && "max-w-[210px] rounded-t-[26px] border-[4px] p-3"
          )}
        >
          <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="flex items-center justify-between px-1">
            <span className="text-[9px] font-bold text-slate-800 dark:text-slate-100">
              Announcements
            </span>
            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[7px] font-semibold text-blue-600 dark:bg-blue-950 dark:text-blue-300">
              New
            </span>
          </div>
          <div className="mt-2 space-y-2">
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-slate-900">
              <div className="h-1.5 w-16 rounded bg-slate-700 dark:bg-slate-300" />
              <div className="mt-1.5 h-1 w-full rounded bg-slate-200 dark:bg-slate-700" />
              <div className="mt-1 h-1 w-4/5 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-slate-900">
              <div className="h-1.5 w-14 rounded bg-slate-700 dark:bg-slate-300" />
              <div className="mt-1.5 h-1 w-full rounded bg-slate-200 dark:bg-slate-700" />
              <div className="mt-1 h-1 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
          </div>
        </div>
        </div>
      </div>
    );
  }

  if (type === "rental") {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center overflow-hidden bg-slate-100/90 p-4 dark:bg-slate-900/70",
          isDetail && "p-8"
        )}
      >
        <div
          data-project-mockup-inner
          className="w-full max-w-[340px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950"
        >
          {/* Browser chrome */}
          <div className="flex items-center gap-1.5 border-b border-slate-100 bg-slate-50 px-3 py-1.5 dark:border-slate-800 dark:bg-slate-900">
            <span className="size-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
            <span className="size-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
            <span className="size-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
            <div className="ml-2 h-2.5 flex-1 rounded bg-white dark:bg-slate-800" />
          </div>
          {/* Dark Hero Preview */}
          <div className="bg-slate-900 px-4 py-4 text-white">
            <div className="flex items-center justify-between text-[7px] text-slate-300">
              <span className="font-semibold tracking-wide text-white">JKT RENTAL</span>
              <span>Fleet · Rates · Book</span>
            </div>
            <div className="mt-3 max-w-[75%]">
              <div className="text-[11px] font-bold leading-tight">
                Ride Jakarta with Ease
              </div>
              <div className="mt-1 text-[8px] text-slate-300">
                Daily & weekly scooter rentals delivered to your stay.
              </div>
              <div className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-1 text-[7px] font-semibold">
                Book Scooter →
              </div>
            </div>
          </div>
          {/* Fleet preview strip */}
          <div className="grid grid-cols-3 gap-2 p-3">
            {["Vario 160", "NMAX 155", "Vespa Sprint"].map((bike) => (
              <div
                key={bike}
                className="rounded-lg border border-slate-100 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="h-4 rounded bg-slate-200/80 dark:bg-slate-800" />
                <div className="mt-1.5 truncate text-[7px] font-semibold text-slate-700 dark:text-slate-200">
                  {bike}
                </div>
                <div className="mt-0.5 h-1 w-8 rounded bg-blue-500/60" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (type === "erp") {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center overflow-hidden bg-slate-100/90 p-4 dark:bg-slate-900/70",
          isDetail && "p-8"
        )}
      >
        <div
          data-project-mockup-inner
          className="flex w-full max-w-[340px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950"
        >
          {/* Dark sidebar */}
          <div className="w-[26%] bg-slate-900 p-2.5 text-slate-300">
            <div className="text-[8px] font-bold text-white">LiteERP</div>
            <div className="mt-3 space-y-1.5">
              <div className="rounded bg-slate-800 px-1.5 py-1 text-[7px] font-medium text-white">
                Dashboard
              </div>
              <div className="px-1.5 py-0.5 text-[7px]">Purchases</div>
              <div className="px-1.5 py-0.5 text-[7px]">Inventory</div>
              <div className="px-1.5 py-0.5 text-[7px]">Invoices</div>
            </div>
          </div>
          {/* Main Workspace */}
          <div className="flex-1 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold text-slate-800 dark:text-slate-100">
                Inventory & Orders
              </span>
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[7px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                Synced
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              <div className="rounded-md border border-slate-100 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-[6px] text-slate-400">PO Active</div>
                <div className="text-[9px] font-bold text-slate-800 dark:text-slate-100">
                  24
                </div>
              </div>
              <div className="rounded-md border border-slate-100 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-[6px] text-slate-400">SKUs</div>
                <div className="text-[9px] font-bold text-slate-800 dark:text-slate-100">
                  418
                </div>
              </div>
              <div className="rounded-md border border-slate-100 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-[6px] text-slate-400">Low Stock</div>
                <div className="text-[9px] font-bold text-amber-600">5</div>
              </div>
            </div>
            <div className="mt-2.5 space-y-1.5">
              {[
                { id: "PO-1042", status: "bg-emerald-500" },
                { id: "PO-1041", status: "bg-blue-500" },
                { id: "PO-1040", status: "bg-slate-400" },
              ].map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between rounded border border-slate-100 px-2 py-1 dark:border-slate-800"
                >
                  <span className="text-[7px] font-medium text-slate-700 dark:text-slate-200">
                    {row.id}
                  </span>
                  <div className="h-1.5 w-16 rounded bg-slate-200 dark:bg-slate-700" />
                  <span className={cn("size-1.5 rounded-full", row.status)} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center overflow-hidden bg-slate-100/90 p-4 dark:bg-slate-900/70",
        isDetail && "p-8"
      )}
    >
      <div
        data-project-mockup-inner
        className="w-full max-w-[320px] rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-700 dark:bg-slate-950"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
          <span className="text-[9px] font-bold text-slate-800 dark:text-slate-100">
            November Ledger
          </span>
          <span className="text-[8px] font-medium text-blue-600 dark:text-blue-400">
            + Quick Entry
          </span>
        </div>
        <div className="mt-2.5 space-y-2">
          {[
            { label: "Coffee & Workspace", amount: "-Rp 45.000" },
            { label: "Cloud Server Renewal", amount: "-Rp 180.000" },
            { label: "Client Retainer", amount: "+Rp 6.500.000" },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between text-[8px]"
            >
              <span className="text-slate-600 dark:text-slate-300">
                {item.label}
              </span>
              <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                {item.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
