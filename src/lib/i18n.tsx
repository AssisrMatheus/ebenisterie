import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { getLocale, type Locale, locales, setLocale } from "#/paraglide/runtime";

/** Content data (species, cuts...) is keyed by short language codes. */
export type DataLang = "en" | "pt" | "fr";
export type L10n = Record<DataLang, string>;

export function dataLang(locale: Locale = getLocale()): DataLang {
	if (locale.startsWith("pt")) return "pt";
	if (locale.startsWith("fr")) return "fr";
	return "en";
}

export const localeLabels: Record<Locale, { short: string; name: string; flag: string }> = {
	en: { short: "EN", name: "English", flag: "🇨🇦" },
	"pt-BR": { short: "PT", name: "Português", flag: "🇧🇷" },
	"fr-CA": { short: "FR", name: "Français (Québec)", flag: "⚜️" },
};

const Ctx = createContext<{ locale: Locale; change: (l: Locale) => void }>({
	locale: "en",
	change: () => {},
});

export function LocaleProvider({ children }: { children: ReactNode }) {
	const [locale, setLoc] = useState<Locale>(() => getLocale());
	const change = useCallback((l: Locale) => {
		setLocale(l, { reload: false });
		setLoc(l);
	}, []);
	useEffect(() => {
		document.documentElement.lang = locale;
	}, [locale]);
	return (
		<Ctx.Provider value={{ locale, change }}>
			{/* re-mount the tree so every m.*() call re-evaluates */}
			<div key={locale} className="contents">
				{children}
			</div>
		</Ctx.Provider>
	);
}

export function useLocale() {
	const { locale, change } = useContext(Ctx);
	const lang = dataLang(locale);
	const t = useCallback((s: L10n | undefined) => (s ? (s[lang] ?? s.en) : ""), [lang]);
	return { locale, lang, change, t, locales };
}
