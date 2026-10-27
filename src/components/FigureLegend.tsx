import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { FigureDefinition, SeriesDefinition, Transform } from "../types";
import { axesInUse, seriesColor, visibleSeriesDefs } from "../lib/transforms";
import { useReducedMotion } from "../lib/hooks";
import { IconChevronLeft, IconChevronRight } from "./Icons";

interface Props {
  figure: FigureDefinition;
  transform: Transform;
  hidden?: string[];
  onToggle?: (seriesId: string) => void;
}

function Swatch({ figure, s }: { figure: FigureDefinition; s: SeriesDefinition }) {
  const color = seriesColor(figure, s);
  const kind = s.kind ?? figure.chartType;
  if (kind === "bar" || kind === "area") {
    return (
      <svg width="12" height="12" aria-hidden="true" className="legend__sw">
        <rect x="1" y="1" width="10" height="10" fill={color} />
      </svg>
    );
  }
  if (kind === "scatter" || s.markers) {
    return (
      <svg width="20" height="12" aria-hidden="true" className="legend__sw">
        {s.markers && <line x1="1" y1="6" x2="19" y2="6" stroke={color} strokeWidth={1.6} />}
        <circle cx="10" cy="6" r="3.5" fill={color} />
      </svg>
    );
  }
  return (
    <svg width="20" height="10" aria-hidden="true" className="legend__sw">
      <line
        x1="1"
        y1="5"
        x2="19"
        y2="5"
        stroke={color}
        strokeWidth={s.reference ? 1.5 : 2.2}
        strokeDasharray={s.dashed ? "4 3" : undefined}
      />
    </svg>
  );
}

/**
 * Series shown in the legend (none for a single-series category chart). Shared with the PDF export.
 * Series that are off by default only appear where they can be turned on.
 */
export function legendSeries(figure: FigureDefinition, transform: Transform, withOff = false): SeriesDefinition[] {
  if (figure.chartType === "table") return [];
  const defs = visibleSeriesDefs(figure, transform).filter((s) => !s.hideInLegend && (withOff || !s.off));
  return figure.xType === "category" && defs.length <= 1 ? [] : defs;
}

/** As in the report: name the axis when the figure shows two. */
export function legendLabel(figure: FigureDefinition, s: SeriesDefinition, hidden?: string[]): string {
  const axes = axesInUse(figure, hidden);
  const dual = axes.left && axes.right;
  return dual && !/ás\)$/.test(s.name) ? `${s.name} (${s.axis === "right" ? "h" : "v"}. ás)` : s.name;
}

/** A legend that would wrap to more rows than this becomes one row that pages sideways, as in Power BI. */
const MAX_ROWS = 5;

function rowCount(list: HTMLElement) {
  const tops = new Set<number>();
  for (const li of Array.from(list.children)) tops.add(Math.round((li as HTMLElement).offsetTop));
  return tops.size;
}

/** Legend below the plot. Interactive (toggles series) in spotlight mode. */
export function FigureLegend({ figure, transform, hidden = [], onToggle }: Props) {
  const defs = legendSeries(figure, transform, !!onToggle);
  const label = (s: SeriesDefinition) => legendLabel(figure, s, onToggle ? hidden : undefined);
  const labels = defs.map(label).join("\n");
  const listRef = useRef<HTMLUListElement>(null);
  const [paged, setPaged] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });
  const reduced = useReducedMotion();

  const updateEdges = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    setEdges({ start: list.scrollLeft <= 1, end: list.scrollLeft + list.clientWidth >= list.scrollWidth - 1 });
  }, []);

  // Lay the legend out wrapped, count the rows, and page it only when there are too many.
  // Re-checked when the width or the labels change.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list?.parentElement) return;
    const wrap = list.parentElement;
    let width = -1;
    const measure = () => {
      if (wrap.clientWidth === width) return;
      width = wrap.clientWidth;
      list.classList.remove("legend--paged");
      const tooMany = rowCount(list) > MAX_ROWS;
      list.classList.toggle("legend--paged", tooMany);
      setPaged(tooMany);
      updateEdges();
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(wrap);
    return () => ro?.disconnect();
  }, [labels, updateEdges]);

  if (defs.length === 0) return null;

  const page = (dir: 1 | -1) => listRef.current?.scrollBy({ left: dir * listRef.current.clientWidth, behavior: reduced ? "auto" : "smooth" });

  return (
    <div className="legend-wrap">
      {paged && (
        <button type="button" className="legend-pager legend-pager--prev" aria-label="Fyrri skýringar" disabled={edges.start} onClick={() => page(-1)}>
          <IconChevronLeft size={16} />
        </button>
      )}
      <ul
        ref={listRef}
        className={`legend${onToggle ? " legend--interactive" : ""}${paged ? " legend--paged" : ""}`}
        aria-label="Skýringar"
        onScroll={paged ? updateEdges : undefined}
      >
        {defs.map((s) => {
          const off = hidden.includes(s.id);
          const text = label(s);
          return (
            <li key={s.id} title={paged ? text : undefined}>
              {onToggle ? (
                <button type="button" className={`legend__item${off ? " is-off" : ""}`} aria-pressed={!off} onClick={() => onToggle(s.id)}>
                  <Swatch figure={figure} s={s} />
                  <span>{text}</span>
                </button>
              ) : (
                <span className="legend__item">
                  <Swatch figure={figure} s={s} />
                  <span>{text}</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {paged && (
        <button type="button" className="legend-pager legend-pager--next" aria-label="Næstu skýringar" disabled={edges.end} onClick={() => page(1)}>
          <IconChevronRight size={16} />
        </button>
      )}
    </div>
  );
}
