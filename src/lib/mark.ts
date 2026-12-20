/**
 * TTP monogram geometry — single source of truth for the SVG logo and the 3D hero.
 *
 * TTP = Trust the Process.
 * Concept: two T's and a P built on one top line. A slanted cut separates the
 * first T ("Trust") from the rest; the second T and the P share one stem and
 * read as a single connected structure ("the Process").
 *
 * Coordinates live on a 48-unit grid with a 7-unit stroke.
 */
export const MARK_VIEWBOX = "5.25 2 44 44";

/** Centre of the drawn glyph in grid units (used to centre the 3D model). */
export const MARK_CENTER = { x: 27.25, y: 24 } as const;

/** Left crossbar + first stem: the first T. */
export const MARK_T1 = "M6 6H20.75L22.75 13H17.5V42H10.5V13H6Z";

/** Right crossbar + shared stem: the second T (its stem is also the stem of the P). */
export const MARK_T2 = "M22.25 6H38V13H33.5V42H26.5V13H24.25Z";

/** Bowl of the P, continuing the second crossbar into a curve. */
export const MARK_P = "M38 6A10.5 10.5 0 0 1 38 27H33.5V20H38A3.5 3.5 0 0 0 38 13Z";

/** The slanted gap between the crossbars, used as an accent line in 3D. */
export const MARK_CUT = "M20.75 6H22.25L24.25 13H22.75Z";

export const MARK_PATHS = [MARK_T1, MARK_T2, MARK_P] as const;
