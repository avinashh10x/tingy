import { Hint } from "@/components/ui/hint";
import { cn } from "@/lib/utils";
import { SectionHead } from "./SectionHead";

/*
 * Free versions, checked on 31 December 2026. Recheck before changing the date.
 * TinyPNG:  tinypng.com, tinypng.com/pricing/web
 * iLoveIMG: iloveimg.com/pricing, /help/faq, /help/privacy
 * Squoosh:  squoosh.app (opened and used), github.com/GoogleChromeLabs/squoosh
 * A dash means the tool's own pages don't mention it.
 */
const TOOLS = ["Tingy", "TinyPNG", "iLoveIMG", "Squoosh"];
const ROWS: [string, string, string, string, string][] = [
  ["Images at once", "100", "20", "30", "1"],
  ["Size limit", "20 MB each", "5 MB each", "200 MB per task", "-"],
  ["Set a maximum file size", "Yes", "-", "-", "No"],
  ["Choose the quality", "Yes, or automatic", "Automatic", "Automatic", "Yes"],
  ["Compare before and after", "Yes", "Yes", "-", "Yes"],
  ["Ad-free", "Yes", "Paid plans", "Paid plans", "-"],
  ["Open source", "Yes", "-", "-", "Yes"],
  ["Images kept on a server", "Deleted after use", "Up to 48 hours", "Up to 2 hours", "Never uploaded"],
];

export function Compare() {
  return (
    <section>
      <SectionHead
        title="Tingy and other tools"
        hint={
          <Hint about="this comparison">
            Free versions, checked on 31 December 2026. A dash means their own pages don&apos;t mention it.
          </Hint>
        }
      >
        Got a big batch or a strict size limit? Use Tingy. If images must never leave your device, use Squoosh.
      </SectionHead>
      <div
        role="region"
        aria-label="Tingy and other tools"
        tabIndex={0}
        className="relative mt-6 overflow-x-auto rounded-panel bg-surface p-2 sm:p-3"
      >
        <table className="w-full min-w-[720px] table-fixed border-separate border-spacing-0 text-left">
          <thead>
            <tr>
              <td className="w-[26%]" />
              {TOOLS.map((tool, i) => (
                <th
                  key={tool}
                  scope="col"
                  className={cn("px-4 pt-4 pb-3 text-lg font-medium", i === 0 ? "rounded-t-xl bg-tint" : "text-muted")}
                >
                  {tool}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([name, ...cells], row) => (
              <tr key={name}>
                <th scope="row" className="border-t border-line px-3 py-3.5 font-normal">
                  {name}
                </th>
                {cells.map((cell, i) => (
                  <td
                    key={i}
                    className={cn(
                      "border-t border-line px-4 py-3.5 tabular-nums",
                      i === 0 ? "bg-tint font-medium" : "text-muted",
                      i === 0 && row === ROWS.length - 1 && "rounded-b-xl",
                    )}
                  >
                    {cell === "-" ? (
                      <>
                        <span aria-hidden="true">-</span>
                        <span className="sr-only">Not mentioned</span>
                      </>
                    ) : row === 0 ? (
                      <span className={cn("text-2xl font-medium tracking-tight", i === 0 && "text-4xl text-data")}>{cell}</span>
                    ) : (
                      cell
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
