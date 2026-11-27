import type { ArticleTestNotes } from '@/config/editorial';

/** Only recorded fields render; missing notes never become test claims. */
export function ArticleTesting({
  notes,
  labels,
}: {
  notes?: ArticleTestNotes;
  labels: {
    title: string;
    environment: string;
    appVersion: string;
    date: string;
    tested: string;
    notTested: string;
  };
}) {
  const clean = (value: unknown) =>
    typeof value === 'string' ? value.trim() : '';
  const environment = [clean(notes?.system), clean(notes?.systemVersion)]
    .filter(Boolean)
    .join(' ');
  const appVersion = clean(notes?.appVersion);
  const date = clean(notes?.date);
  const list = (values: readonly string[] | undefined) =>
    Array.isArray(values) ? values.map(clean).filter(Boolean) : [];
  const tested = list(notes?.tested);
  const notTested = list(notes?.notTested);
  if (
    !environment &&
    !appVersion &&
    !date &&
    !tested.length &&
    !notTested.length
  )
    return null;

  return (
    <section
      aria-labelledby="how-this-was-tested"
      className="border-border mb-8 rounded-[var(--radius)] border p-4 sm:p-6"
    >
      <h2
        id="how-this-was-tested"
        className="font-display text-xl font-semibold"
      >
        {labels.title}
      </h2>
      <dl className="mt-4 space-y-4 text-sm">
        {environment && (
          <div>
            <dt className="text-muted-foreground">{labels.environment}</dt>
            <dd className="mt-1">{environment}</dd>
          </div>
        )}
        {appVersion && (
          <div>
            <dt className="text-muted-foreground">{labels.appVersion}</dt>
            <dd className="mt-1">{appVersion}</dd>
          </div>
        )}
        {date && (
          <div>
            <dt className="text-muted-foreground">{labels.date}</dt>
            <dd className="mt-1">
              <time dateTime={date}>{date}</time>
            </dd>
          </div>
        )}
        {[
          { label: labels.tested, items: tested },
          { label: labels.notTested, items: notTested },
        ]
          .filter(({ items }) => items.length)
          .map(({ label, items }) => (
            <div key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="mt-1">
                <ul className="list-disc space-y-1 pl-5">
                  {items.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
      </dl>
    </section>
  );
}
