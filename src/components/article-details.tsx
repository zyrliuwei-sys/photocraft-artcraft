type TestsRunOn = {
  system: string;
  version: string;
  date: string;
};

/** Optional, human-entered evidence. Missing data never becomes a test claim. */
export function ArticleDetails({
  testsRunOn,
  appVersion,
  lastUpdated,
  labels,
}: {
  testsRunOn?: TestsRunOn;
  appVersion?: string;
  lastUpdated?: string;
  labels: {
    title: string;
    testsRunOn: string;
    appVersion: string;
    lastUpdated: string;
  };
}) {
  const clean = (value: unknown) =>
    typeof value === 'string' ? value.trim() : '';
  const system = clean(testsRunOn?.system);
  const version = clean(testsRunOn?.version);
  const date = clean(testsRunOn?.date);
  const environment =
    system && version && date ? `${system} ${version} · ${date}` : undefined;
  const items = [
    { label: labels.testsRunOn, value: environment },
    { label: labels.appVersion, value: clean(appVersion) },
    { label: labels.lastUpdated, value: clean(lastUpdated) },
  ].filter((item) => item.value);
  if (items.length === 0) return null;
  return (
    <dl
      aria-label={labels.title}
      className="border-border mb-8 grid gap-3 rounded-[var(--radius)] border p-4 text-sm sm:grid-cols-3"
    >
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-muted-foreground">{item.label}</dt>
          <dd className="mt-1 font-medium">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
