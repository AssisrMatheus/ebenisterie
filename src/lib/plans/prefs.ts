import type { Units } from "./conventions";

const KEY = "ebeniste-plan-units";

/** Units used on generated shop drawings (the school guide's shop drawings are in inches). */
export function getPlanUnits(): Units {
	if (typeof localStorage === "undefined") return "mm";
	const v = localStorage.getItem(KEY);
	return v === "in" ? "in" : "mm";
}

export function setPlanUnits(u: Units) {
	localStorage.setItem(KEY, u);
}
