import clsx from "clsx";
import { type DataLang, useLocale } from "#/lib/i18n";
import { formatLength, PLAN, type Units } from "#/lib/plans/conventions";
import {
	type BomRow,
	bom,
	type Furniture,
	materialName,
	rowLabel,
} from "#/lib/plans/model";

export interface NomenclatureProps {
	furniture: Furniture;
	lang?: DataLang;
	units?: Units;
	/** repère number or letter to highlight */
	highlightRepere?: number | string | null;
	onRowClick?: (row: BomRow) => void;
	/** first column with the circled letter (the legend of the drawing) */
	showLetter?: boolean;
	/** caption « Liste de débit » */
	caption?: boolean;
	className?: string;
}

const UNIT_SUFFIX: Record<Units, Record<DataLang, string>> = {
	mm: { fr: "mm", en: "mm", pt: "mm" },
	in: { fr: "po", en: "in", pt: "pol" },
};

/**
 * Liste de débit: Description | Matériau | Quantité | Ép. | Larg. | Long.
 * (Épaisseur × Largeur × Longueur, length always along the grain.)
 */
export function Nomenclature({
	furniture,
	lang: langProp,
	units: unitsProp,
	highlightRepere,
	onRowClick,
	showLetter = true,
	caption = true,
	className,
}: NomenclatureProps) {
	const { lang: ctxLang } = useLocale();
	const lang = langProp ?? ctxLang;
	const units = unitsProp ?? furniture.units ?? PLAN.units;
	const rows = bom(furniture);
	const T = PLAN.cutList;
	const u = UNIT_SUFFIX[units][lang];
	const num = "px-2 py-1.5 text-right tabular-nums whitespace-nowrap";
	return (
		<div
			className={clsx(
				"overflow-x-auto rounded-xl border-2 border-ink/80 bg-sheet",
				className,
			)}
		>
			<table className="w-full border-collapse text-sm text-ink">
				{caption && (
					<caption className="border-b-2 border-ink/80 px-3 py-1.5 text-left font-display text-base font-bold uppercase tracking-wide">
						{T.title[lang]}
					</caption>
				)}
				<thead>
					<tr className="border-b border-ink/60 bg-alloy/60 text-xs font-bold uppercase tracking-wide">
						{showLetter && (
							<th className="px-2 py-1.5 text-center">{T.letter[lang]}</th>
						)}
						<th className="px-2 py-1.5 text-left">{T.description[lang]}</th>
						<th className="px-2 py-1.5 text-left">{T.material[lang]}</th>
						<th className="px-2 py-1.5 text-right">{T.qty[lang]}</th>
						<th className="px-2 py-1.5 text-right">
							{T.thickness[lang]}{" "}
							<span className="font-semibold normal-case text-graphite">
								({u})
							</span>
						</th>
						<th className="px-2 py-1.5 text-right">
							{T.width[lang]}{" "}
							<span className="font-semibold normal-case text-graphite">
								({u})
							</span>
						</th>
						<th className="px-2 py-1.5 text-right">
							{T.length[lang]}{" "}
							<span className="font-semibold normal-case text-graphite">
								({u})
							</span>
						</th>
					</tr>
				</thead>
				<tbody>
					{rows.map((r) => {
						const on =
							highlightRepere != null &&
							(highlightRepere === r.repere || highlightRepere === r.letter);
						// values without unit symbol: the unit is in the header
						const v = (mm: number) =>
							formatLength(mm, units, lang).replace(/"$/, "");
						return (
							<tr
								key={r.repere}
								onClick={onRowClick ? () => onRowClick(r) : undefined}
								className={clsx(
									"border-b border-ink/15 last:border-b-0 transition-colors",
									on ? "bg-crayon" : "odd:bg-ground/60",
									onRowClick && "cursor-pointer hover:bg-crayon/40",
								)}
							>
								{showLetter && (
									<td className="px-2 py-1">
										<span className="mx-auto flex size-6 items-center justify-center rounded-full border-2 border-ink bg-sheet text-xs font-extrabold">
											{r.letter}
										</span>
									</td>
								)}
								<td className="px-2 py-1.5 font-semibold">
									{rowLabel(r, lang)}
								</td>
								<td className="px-2 py-1.5">
									{materialName(r.material, lang)}
								</td>
								<td className={num}>{r.qty}</td>
								<td className={num}>{v(r.thickness)}</td>
								<td className={num}>{v(r.width)}</td>
								<td className={clsx(num, "font-bold")}>{v(r.length)}</td>
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}
