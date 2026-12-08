import { REPAIR_STATUS_META, type RepairLogItem } from "../types";

type RepairLogsListProps = {
  logs: RepairLogItem[];
};

function formatLogTime(date: Date): string {
  return new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function RepairLogsList({ logs }: RepairLogsListProps) {
  return (
    <section
      aria-labelledby="repair-logs-heading"
      className="rounded-md border border-line bg-surface p-5 sm:p-6"
    >
      <div className="mb-5 flex items-baseline justify-between gap-2 border-b border-line pb-3">
        <div>
          <p className="font-mono text-xs tracking-wider text-ink-muted uppercase">
            AUDIT TRAIL // REPAIR LOGS
          </p>
          <h2
            id="repair-logs-heading"
            className="mt-0.5 text-lg font-bold text-ink"
          >
            سجل حركات الجهاز
          </h2>
        </div>
        <span className="font-mono text-xs tabular-nums text-ink-muted">
          {logs.length} حركة
        </span>
      </div>

      {logs.length === 0 ? (
        <p className="rounded-md border border-dashed border-line-strong bg-ground px-4 py-6 text-center text-sm text-ink-muted">
          لا توجد حركات مسجّلة لهذا الجهاز بعد.
        </p>
      ) : (
        <ol className="space-y-4">
          {logs.map((log, idx) => {
            const toMeta = REPAIR_STATUS_META[log.toStatus];
            const fromMeta = log.fromStatus
              ? REPAIR_STATUS_META[log.fromStatus]
              : null;
            const isLast = idx === logs.length - 1;

            return (
              <li key={log.id} className="relative flex gap-4 pb-2 last:pb-0">
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute top-6 right-[0.4375rem] bottom-0 w-px bg-line"
                  />
                )}

                <span
                  aria-hidden="true"
                  className={`relative z-10 mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-surface ${toMeta.pipClass}`}
                />

                <div className="min-w-0 flex-1 space-y-1.5 rounded-md border border-line bg-ground px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      {fromMeta ? (
                        <>
                          <span className="text-ink-muted">
                            {fromMeta.label}
                          </span>
                          <span aria-hidden="true" className="text-ink-muted">
                            ←
                          </span>
                        </>
                      ) : (
                        <span className="text-ink-muted">تسجيل أولي:</span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium ${toMeta.badgeClass}`}
                      >
                        <span className="font-mono opacity-80">
                          {toMeta.step}
                        </span>
                        <span>{toMeta.label}</span>
                      </span>
                    </div>

                    <time
                      dateTime={log.createdAt.toISOString()}
                      className="font-mono text-xs text-ink-muted"
                    >
                      {formatLogTime(log.createdAt)}
                    </time>
                  </div>

                  {log.note && (
                    <p className="max-w-prose text-sm leading-relaxed text-ink-secondary">
                      {log.note}
                    </p>
                  )}

                  <p className="text-xs text-ink-muted">
                    بواسطة:{" "}
                    <span className="font-medium text-ink-secondary">
                      {log.actorName ?? "النظام"}
                    </span>
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
