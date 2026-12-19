import { formatStartSeasonImport } from '@/core/utilities/startSeason';

import type { StartSeasonImportSummaryType } from '@/core/types/api/airing-season';

/** What the last import did, with the lines it rejected. */
const StartSeasonImportReport = ({ summary }: { summary: StartSeasonImportSummaryType }) => (
  <div className="flex flex-col gap-y-1 rounded-lg border border-panel-border bg-panel-input px-4 py-2 text-sm">
    <span className="font-semibold">{`Imported: ${formatStartSeasonImport(summary)}`}</span>
    {summary.Rejected.map(line => (
      <div key={line.Line} className="flex min-w-0 gap-x-2">
        <span className="shrink-0 opacity-65">{`Line ${line.Line}`}</span>
        <span className="max-w-64 shrink-0 truncate font-mono">{line.Text}</span>
        <span className="min-w-0 text-panel-text-danger">{line.Reason}</span>
      </div>
    ))}
  </div>
);

export default StartSeasonImportReport;
