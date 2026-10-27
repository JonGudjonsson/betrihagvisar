/* ------------------------------------------------------------------ */
/*  How each figure is drawn. The xlsx workbooks carry only data, so  */
/*  chart types, stacking, axes and colours follow the bank's         */
/*  interactive Power BI report (one per chapter), and the printed    */
/*  report (docs/HV_desember 2022.pdf) where Power BI says nothing.   */
/*  Workbook series the Power BI figure leaves out are kept but `off` */
/*  so the reader can turn them on in the spotlight. Series are       */
/*  referred to by their position in the workbook. Figures without   */
/*  an entry get the defaults in applyStyle().                        */
/* ------------------------------------------------------------------ */

import type { ChartType, FigureDefinition, SeriesDefinition } from "../types";

/** The report's chart palette (sRGB from the PDF). */
export const PALETTE = ["#004F6D", "#F37425", "#94AFBE", "#921A1D", "#FFD100", "#0F9277", "#86C550", "#6D6E71", "#7B5EA7", "#5FB3CE", "#C9A227", "#D98C8C"];
export const TARGET_COLOR = "#921A1D";
/** Near-black: stands out over every bar colour in the palette. */
const OVERLAY_COLOR = "#231F20";
const BAND = "#8FC5E0";

export interface FigureStyle {
  /** Kind for every series not listed in bars/lines/areas/points. */
  type?: "line" | "bar" | "area";
  bars?: number[];
  lines?: number[];
  areas?: number[];
  /** Drawn as markers only (quarterly points on an annual chart, survey readings). */
  points?: number[];
  /** Stack all bars/areas (true) or only the listed series. */
  stack?: boolean | number[];
  /** A second stack beside the first (two stacked columns per period). */
  stack2?: number[];
  /** Bars drawn on top of each other instead of side by side. */
  overlap?: boolean;
  /** Category bars drawn horizontally. */
  horizontal?: boolean;
  /** Monthly categories grouped into half-years; series → the series that weights it (others are summed). */
  halfYears?: Record<number, number>;
  /** Drawing and legend order, when it differs from the workbook's. */
  order?: number[];
  dashed?: number[];
  step?: boolean;
  markers?: number[];
  /** Lines joined across missing observations. */
  connect?: number[];
  /** Lines laid over bars (OVERLAY_COLOR unless coloured, with a white halo). */
  overlay?: number[];
  /** Palette index or CSS colour per series; "none" draws nothing (base of a band). */
  colors?: Record<number, number | string>;
  /** Series moved to the right-hand or left-hand axis. */
  right?: number[];
  left?: number[];
  unit?: string;
  unitRight?: string;
  /** Kept in the chart, left out of the legend. */
  hide?: number[];
  /** Not in the official figure: hidden until turned on in the spotlight. */
  off?: number[];
  /** First date shown by default (the official figure starts later than the data). */
  from?: string;
  /** Left out of tooltips. */
  quiet?: number[];
  rename?: Record<number, string>;
  /** Strip this prefix from series names (e.g. "Ný útlán: "). */
  stripPrefix?: string;
}

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** Palette colours 0–3 mixed 40 % and 20 % with white, as Power BI pairs a series with its lighter twin. */
const LIGHT = ["#6695A7", "#F8AC7C", "#BFCFD8", "#BE7677"];
const LIGHTER = ["#33728A", "#F59051", "#A9BFCB", "#A8484A"];

/** New loans and their repayments (VII-5, VII-6): same hue, repayments lighter. */
const NEW_LOANS = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: LIGHTER[0], 6: LIGHTER[1], 7: LIGHTER[2], 8: LIGHTER[3] };

const LOAN_TYPES: FigureStyle = {
  type: "bar",
  lines: [0],
  overlay: [0],
  stack: [1, 2, 3, 4, 5],
  left: [1, 2, 3, 4, 5],
  right: [0],
  unit: "%",
  unitRight: "Ma.kr.",
  off: [0],
  colors: { 1: 2, 2: 3, 3: 0, 4: 1, 5: 4 },
};
const LOAN_LIMITS: FigureStyle = {
  bars: [4, 5, 6],
  right: [0, 1, 2, 3],
  unitRight: "%",
  off: [0, 1],
  colors: { 0: 7, 1: 8, 2: 3, 3: 4, 4: 0, 5: 1, 6: 2 },
};

export const FIGURE_STYLES: Record<string, FigureStyle> = {
  /* I Verðlagsþróun og verðbólguvæntingar */
  "I-2": {
    areas: [2, 3, 4, 5, 6],
    stack: [2, 3, 4, 5, 6],
    colors: { 2: "none", 3: BAND, 4: BAND, 5: BAND, 6: BAND },
    hide: [2, 4, 5, 6],
    quiet: [2, 3, 4, 5, 6],
    rename: { 3: "Bil hæsta og lægsta mats" },
  },
  "I-5": { type: "bar", stack: true, lines: [6], colors: { 0: 0, 1: 2, 2: 6, 3: 3, 4: 4, 5: 5, 6: 1 } },
  "I-6": { bars: [0], colors: { 0: 0, 1: 1, 2: 3, 3: 2, 4: 4 } },
  "I-9": { from: "2004-01-01" },
  "I-12": { bars: [2], colors: { 0: 0, 1: 1, 2: 2 } },
  "I-13": { type: "bar", stack: true },

  /* II Framleiðsla og eftirspurn */
  "II-1": { type: "bar", stack: true, lines: [0], colors: { 0: 4, 1: 0, 2: 1, 3: 2, 4: 3 } },
  "II-2": { bars: [2, 3], colors: { 0: 2, 1: 3, 2: 0, 3: 1 } },
  "II-3": { bars: [0], right: [1], unitRight: "Breyting frá fyrra ári (%)" },
  "II-4": { left: [2] },
  "II-5": { type: "bar", stack: true, lines: [0], colors: { 0: 3, 1: 0, 2: 1, 3: 2 } },
  "II-7": { bars: [2], colors: { 0: 2, 1: 1, 2: 0 } },
  "II-9": { bars: [0], left: [0], right: [1, 2], colors: { 0: 0, 1: 1, 2: 2 } },
  "II-10": { bars: [0] },
  "II-13": { bars: [0], right: [1, 2, 3], unitRight: "Breyting frá fyrra ári (%)" },
  "II-15": { bars: [2], colors: { 0: 2, 1: 1, 2: 0 } },
  "II-17": { bars: [2, 3, 4, 5], stack: true, colors: { 0: 4, 1: 1, 2: 0, 3: 2, 4: 5, 5: 3 } },
  "II-18": { bars: [3, 4], stack: [3, 4], colors: { 0: 1, 1: 2, 2: 0, 3: 5, 4: 6 } },
  "II-20": { bars: [0], colors: { 0: 0, 1: 2, 2: 1 } },
  "II-21": { bars: [1], colors: { 0: 1, 1: 0 } },
  "II-22": { bars: [0] },

  /* III Utanríkisviðskipti og ytri skilyrði */
  "III-1": { bars: [0, 1], colors: { 0: 0, 1: 2, 2: 1 } },
  "III-2": { type: "bar", stack: true, colors: { 0: 3, 1: 2, 2: 1, 3: 0 } },
  "III-3": { type: "bar", stack: true },
  "III-4": { type: "bar", stack: true, lines: [4], colors: { 0: 0, 1: 2, 2: 3, 3: 1, 4: 4 } },
  "III-5": { type: "bar", stack: true, lines: [0], colors: { 0: 4, 1: 0, 2: 3, 3: 2, 4: 5, 5: 1 } },
  "III-6": { type: "bar", stack: true, lines: [5], colors: { 0: 0, 1: 1, 2: 2, 3: 5, 4: 3, 5: 4 } },
  // Power BI: Ríkissjóður in its own column beside the stacked column of the other borrowers.
  "III-8": { type: "bar", stack: [1, 2, 3, 4], stack2: [0], colors: { 0: 4, 1: 0, 2: 1, 3: 2, 4: 3 } },
  "III-9": { type: "bar", stack: true },
  "III-10": { type: "bar", stack: true },
  "III-18": { bars: [1], colors: { 0: 1, 1: 0 } },
  // Power BI shows price and volume as two charts; volume is here, off until turned on.
  "III-19": { type: "bar", unit: "Breyting milli ára (%)", colors: { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 }, off: [3, 4, 5] },
  // Power BI: catch and export value as two stacked charts; here two stacks side by side.
  "III-20": { type: "bar", stack: [0, 1, 2], stack2: range(3, 7), right: range(3, 7), unitRight: "Ma.kr.", colors: { 0: 5, 1: 6, 2: 9, 3: 0, 4: 1, 5: 2, 6: 3, 7: 4 } },
  "III-21": {
    type: "bar",
    stack: true,
    lines: [0],
    colors: { 0: 1, 1: 0, 2: 3, 3: 5, 4: 0, 5: 3, 6: 5 },
    hide: [4, 5, 6],
    rename: { 1: "Samgöngur", 2: "Ferðalög", 3: "Annað" },
  },
  "III-22": { type: "bar", stack: true, lines: [0], overlay: [0], off: [0] },
  "III-23": { type: "bar" },
  "III-24": { colors: { 0: 1, 1: 0 } },
  "III-25": { colors: { 0: 1, 1: 0, 2: 2, 3: 3 } },
  "III-27": { colors: { 0: 1, 1: 0 } },

  /* IV Vinnumarkaður og tekjur */
  "IV-1": { type: "bar", stack: true, lines: [3], colors: { 0: 3, 1: 0, 2: 2, 3: 1 } },
  "IV-2": { type: "bar", stack: true, from: "2003-01-01" },
  "IV-4": { colors: { 0: 0, 1: 1, 2: 0, 3: 1 }, dashed: [0, 1] },
  "IV-5": { type: "bar", stack: true, lines: [2], colors: { 0: 0, 1: 2, 2: 1 } },
  "IV-6": { type: "bar", stack: true, lines: [2], colors: { 0: 0, 1: 2, 2: 1 } },
  "IV-7": { type: "bar", stack: true, lines: [0], colors: { 0: 1, 1: 0, 2: 2, 3: 3 } },
  "IV-8": { type: "bar", stack: true, lines: [4] },
  "IV-9": { type: "bar" },
  "IV-10": { type: "bar", stack: true, lines: [0], colors: { 0: 1, 1: 0, 2: 2 } },
  "IV-11": { type: "bar", horizontal: true, colors: { 0: LIGHT[0], 1: 0, 2: LIGHT[1], 3: 1 } },
  "IV-13": { bars: [0], colors: { 0: 2, 1: 0, 2: 1, 3: 3 } },
  "IV-14": { type: "bar", stack: true, lines: [0], colors: { 0: 1, 1: 0, 2: 2, 3: 3 } },
  "IV-15": { bars: [2], colors: { 0: 1, 1: 2, 2: 0 } },

  /* V Opinber fjármál */
  "V-1": { bars: [2], dashed: [3, 4, 5], colors: { 0: 0, 1: 1, 2: 2, 3: LIGHT[0], 4: LIGHT[1], 5: 3 } },
  "V-2": { bars: [2], dashed: [3, 4, 5], colors: { 0: 0, 1: 1, 2: 2, 3: LIGHT[0], 4: LIGHT[1], 5: 3 } },
  "V-3": { bars: [2], dashed: [3, 4, 5], colors: { 0: 0, 1: 1, 2: 2, 3: LIGHT[0], 4: LIGHT[1], 5: 3 } },
  "V-5": { type: "bar", stack: true, lines: [0], colors: { 0: 1, 1: 0, 2: 2, 3: 3 } },
  "V-6": { type: "bar", stack: true, lines: [0], colors: { 0: 1, 1: 0, 2: 2 } },
  "V-10": { colors: { 0: 0, 1: 0, 2: 1, 3: 1 }, dashed: [1, 3] },
  "V-12": { colors: { 0: 0, 1: 1, 2: 2, 3: 0, 4: 1, 5: 2 }, dashed: [3, 4, 5] },
  "V-13": { bars: [0, 1], colors: { 0: 0, 1: 1, 2: 3, 3: 2 } },
  "V-14": { bars: [0, 1], colors: { 0: 0, 1: 2, 2: 1 } },

  /* VI Eignamarkaðir */
  "VI-1": { bars: [0] },
  "VI-6": { colors: { 0: 1, 1: 0 } },
  "VI-9": { bars: [0, 1, 2], stack: [0, 1, 2], colors: { 3: 3 } },
  "VI-10": { type: "bar", stack: true, lines: [3], colors: { 0: 0, 1: 1, 2: 2, 3: 3, 4: LIGHT[0], 5: LIGHT[1], 6: LIGHT[2] } },
  "VI-11": { type: "area", stack: true },
  "VI-12": { bars: [1], unitRight: "Breyting frá fyrra ári (%)", colors: { 0: 1, 1: 0 } },
  "VI-13": { type: "bar", stack: true },
  "VI-14": { bars: [3], colors: { 0: 1, 1: 2, 2: 3, 3: 0 } },

  /* VII Heimili og fyrirtæki */
  "VII-1": { type: "bar", stack: true, lines: [5], colors: { 0: 0, 1: 2, 2: 3, 3: 4, 4: 5, 5: 1 } },
  "VII-2": { type: "bar", stack: true, lines: [5], colors: { 0: 0, 1: 2, 2: 3, 3: 4, 4: 5, 5: 1 } },
  "VII-3": { type: "bar", stack: true, lines: [3] },
  "VII-4": { type: "bar", stack: true, lines: [4] },
  "VII-5": { type: "bar", stack: true, lines: [4], colors: NEW_LOANS },
  "VII-6": {
    type: "bar",
    stack: true,
    lines: [4],
    colors: NEW_LOANS,
    rename: {
      0: "Ný útlán: Óverðtryggð",
      1: "Ný útlán: Verðtryggð",
      2: "Ný útlán: Í erlendum gjaldmiðlum",
      3: "Ný útlán: Eignaleigusamningar",
      5: "Umfram- og uppgreiðslur: Óverðtryggð",
      6: "Umfram- og uppgreiðslur: Verðtryggð",
      7: "Umfram- og uppgreiðslur: Í erlendum gjaldmiðlum",
      8: "Umfram- og uppgreiðslur: Eignaleigusamningar",
    },
  },
  "VII-7": { type: "bar", stack: true },
  "VII-8": { type: "bar", stack: true },
  "VII-9": { type: "bar", stack: true, lines: [4] },
  "VII-10": { type: "bar", stack: true },
  "VII-11": { type: "bar", stack: true },
  "VII-12": { type: "bar", colors: { 0: 1, 1: 0 } },
  "VII-13": { type: "bar", stack: true },
  "VII-14": { type: "bar", stack: true },
  "VII-15": { bars: [0] },
  "VII-16": { bars: [0, 1], colors: { 0: 0, 1: 2, 2: 1, 3: 3 } },
  "VII-17": { bars: [2] },
  // Power BI: 100% stacked shares only; the loan amount is off, a line on its own axis when turned on.
  "VII-18": LOAN_TYPES,
  "VII-19": LOAN_TYPES,
  // Power BI: shares above the LTV/DSTI limits as columns, averages on the right; loan counts are off.
  "VII-20": LOAN_LIMITS,
  "VII-21": LOAN_LIMITS,
  // Power BI: the latest snapshot by half-year of the next rate reset; óverðtryggð first.
  "VII-29": { bars: [0, 1], lines: [2, 3], stack: [0, 1], right: [2, 3], halfYears: { 2: 0, 3: 1 }, order: [1, 0, 3, 2], colors: { 0: 1, 1: 0, 2: 3, 3: 2 } },

  /* VIII Fjármálamarkaðir */
  "VIII-1": { unit: "12 mánaða breyting (%)" },
  "VIII-3": { type: "bar" },
  "VIII-4": { type: "bar", stack: true, lines: [4], colors: { 0: 0, 1: 2, 2: 1, 3: 3, 4: 4 } },
  "VIII-5": { bars: [0, 1, 2], stack: [0, 1, 2], right: [3], colors: { 0: 0, 1: 2, 2: 3, 3: 1 } },
  "VIII-6": { type: "bar", stack: true },
  "VIII-7": { bars: [0], colors: { 0: 0, 1: 2, 2: 3 } },
  "VIII-10": { connect: [2, 3, 4], colors: { 0: 0, 1: 3, 2: 1, 3: 2, 4: 4 } },
  "VIII-15": { off: [10] },
  "VIII-28": { type: "bar", stack: true },
  "VIII-29": { bars: [0] },
  "VIII-30": { type: "bar" },
  "VIII-31": { bars: [0], unitRight: "%" },
  "VIII-32": { type: "bar", stack: true },
  "VIII-33": { type: "bar", stack: true, lines: [4], colors: { 0: 0, 1: 5, 2: 2, 3: 1, 4: 3 } },
  "VIII-34": { type: "bar", stack: true, lines: [0], colors: { 0: 1, 1: 2, 2: 0 } },
  "VIII-35": { type: "bar", stack: true, lines: [4] },
  "VIII-36": { type: "bar", stack: true, lines: [0], colors: { 0: 2, 1: 0, 2: 1 } },

  /* IX Fjármálakerfið */
  "IX-1": { type: "bar", stack: true, lines: [6], overlay: [6], off: [6] },
  "IX-2": { type: "area", stack: true },
  "IX-4": { type: "bar", stack: true },
  "IX-5": { type: "area", stack: true },
  "IX-6": { type: "area", stack: true },
  "IX-7": { type: "bar" },
  "IX-8": { type: "bar", stack: true },
  "IX-9": { type: "bar", stack: true },
  "IX-11": { type: "line" },
  "IX-12": { type: "bar", stack: true },
  "IX-13": { type: "bar", stack: true },
  "IX-14": { type: "area", stack: true },
  "IX-15": { type: "area", stack: true },
  "IX-16": { type: "bar", stack: true },
  "IX-17": { type: "bar", stack: true },
  "IX-18": { type: "bar", stack: true },
  "IX-21": { bars: [1], colors: { 0: 2, 1: 0, 2: 1 } },
  "IX-23": { type: "bar", stack: true },
  "IX-24": { type: "bar", stack: true },
  "IX-25": { type: "bar", stack: true },

  /* X Alþjóðleg efnahagsmál og erlendur samanburður */
  "X-5": { type: "bar" },
  "X-6": { type: "bar" },
  "X-29": { left: [2] },
  "X-39": { from: "1998-01-01" },
  "X-40": { type: "line" },
};

const MONTH_RE = /^(jan|feb|mar|apr|maí|jún|júl|ág|sep|okt|nóv|des)/i;

/**
 * Turn a catalogue entry's series into drawable series definitions: chart kinds, stacking,
 * colours, axes and legend visibility. Explicit styles win over the defaults:
 * - inflation targets are thin reference lines in the report's dark red,
 * - "25 ára meðaltal" style long-run averages are dashed,
 * - category figures are bars, unless the categories are months (one line per year),
 * - a second copy of a series ("Óverðtryggð (2)") shares its colour and stays out of the legend.
 */
export function applyStyle(
  fig: FigureDefinition,
  raw: { name: string; axis: "left" | "right" }[],
): {
  chartType: ChartType;
  series: SeriesDefinition[];
  unit?: string;
  unitRight?: string;
  barOverlap?: boolean;
  horizontal?: boolean;
  halfYears?: Record<string, string>;
  from?: string;
} {
  const st = FIGURE_STYLES[fig.id] ?? {};
  const isMonths = fig.xType === "category" && (fig.categories ?? []).length > 0 && (fig.categories ?? []).every((c) => MONTH_RE.test(c));
  const base: ChartType = st.type ?? (fig.xType === "category" && !isMonths ? "bar" : "line");
  const has = (list: number[] | undefined, i: number) => !!list?.includes(i);
  const stackAll = st.stack === true;

  let paletteNext = 0;
  const colorOf = new Map<string, string>();
  const series: SeriesDefinition[] = [];

  raw.forEach((r, i) => {
    let name = st.rename?.[i] ?? r.name;
    if (st.stripPrefix && name.startsWith(st.stripPrefix)) name = name.slice(st.stripPrefix.length);
    const isTarget = /markmið/i.test(name);
    const kind = has(st.points, i) ? "scatter" : has(st.bars, i) ? "bar" : has(st.lines, i) || isTarget ? "line" : has(st.areas, i) ? "area" : base;
    const isAverage = /^\d+ ára meðaltal$/i.test(name);
    const dup = /^(.*) \(2\)$/.exec(name);
    const twin = dup && colorOf.has(dup[1]) ? dup[1] : undefined;

    let color: string;
    const c = st.colors?.[i];
    if (typeof c === "number") color = PALETTE[c % PALETTE.length];
    else if (c === "none") color = "transparent";
    else if (c) color = c;
    else if (has(st.overlay, i)) color = OVERLAY_COLOR;
    else if (twin) color = colorOf.get(twin) ?? PALETTE[0];
    else if (isTarget) color = TARGET_COLOR;
    else color = PALETTE[paletteNext++ % PALETTE.length];
    colorOf.set(name, color);

    const stackable = kind === "bar" || kind === "area";
    const stacked = stackable && (stackAll || (Array.isArray(st.stack) && st.stack.includes(i)));
    series.push({
      id: `s${i}`,
      name: twin ?? name,
      kind,
      axis: has(st.right, i) ? "right" : has(st.left, i) ? "left" : r.axis,
      color,
      stack: stacked ? (kind === "area" ? "area" : "bars") : stackable && has(st.stack2, i) ? "bars2" : undefined,
      dashed: has(st.dashed, i) || isAverage || undefined,
      reference: isTarget || isAverage || undefined,
      step: st.step || undefined,
      markers: has(st.markers, i) || undefined,
      connectNulls: has(st.connect, i) || undefined,
      overlay: has(st.overlay, i) || undefined,
      hideInLegend: has(st.hide, i) || !!twin || undefined,
      off: has(st.off, i) || undefined,
      noTooltip: has(st.quiet, i) || undefined,
    });
  });

  const ordered = st.order ? st.order.map((i) => series.find((s) => s.id === `s${i}`)!).filter(Boolean) : series;
  const halfYears = st.halfYears
    ? Object.fromEntries(Object.entries(st.halfYears).map(([v, w]) => [`s${v}`, `s${w}`]))
    : undefined;
  return {
    chartType: base,
    series: ordered,
    unit: st.unit,
    unitRight: st.unitRight,
    barOverlap: st.overlap,
    horizontal: st.horizontal,
    halfYears,
    from: st.from,
  };
}
