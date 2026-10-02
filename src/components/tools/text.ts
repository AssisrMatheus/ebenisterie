/** Prompts, tips and explanations of the tool questions. */
import { toolById } from "#/data/tools";
import type { L10n } from "#/lib/i18n";
import type { ToolQuestion } from "#/lib/games/tools";
import { modelInfo } from "./ToolModel";

type T = (s: L10n | undefined) => string;
const tr = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });

export function partName(tool: string, part: string, t: T) {
	const p = modelInfo(toolById(tool).model).parts.find((x) => x.id === part);
	return p ? t(p.names) : part;
}

export function toolPrompt(q: ToolQuestion, t: T): string {
	const tool = toolById(q.tool);
	const name = t(tool.names);
	const lower = name.charAt(0).toLowerCase() + name.slice(1);
	switch (q.kind) {
		case "tool_name":
			return t(
				tr(
					"What is this tool called?",
					"Como se chama esta ferramenta?",
					"Comment s’appelle cet outil ?",
				),
			);
		case "tool_job":
			return `${t(q.task ? tr("Which clamp to", "Qual grampo para", "Quelle serre pour") : tr("Which tool to", "Qual ferramenta para", "Quel outil pour"))} ${t(q.task ?? tool.job)}${t(tr("?", "?", " ?"))}`;
		case "tool_part":
			return `${t(tr("Tap:", "Toque:", "Touchez :"))} ${partName(q.tool, q.part, t)}`;
		case "tool_game":
			switch (q.game) {
				case "assemble":
					return `${t(tr("Put the", "Monte o", "Remontez le"))} ${lower} ${t(tr("back together", "", ""))}`.trim();
				case "disassemble":
					return `${t(tr("Take apart the", "Desmonte o", "Démontez le"))} ${lower}`;
				case "plane_depth":
					return t(
						tr(
							`Set a ${q.target} mm cut`,
							`Regule um corte de ${q.target} mm`,
							`Réglez une passe de ${String(q.target).replace(".", ",")} mm`,
						),
					);
				case "plane_lateral":
					return t(
						tr(
							"Set the edge parallel to the sole",
							"Deixe o gume paralelo à sola",
							"Réglez le tranchant parallèle à la semelle",
						),
					);
				case "chipbreaker":
					return t(
						tr(
							"Set the chipbreaker at the right distance from the edge",
							"Ponha o contraferro à distância certa do gume",
							"Placez le contre-fer à la bonne distance du tranchant",
						),
					);
				case "gauge":
					return t(
						tr(
							`Set the marking gauge to ${q.target} mm`,
							`Regule o graminho em ${q.target} mm`,
							`Réglez le trusquin à ${String(q.target).replace(".", ",")} mm`,
						),
					);
				case "bevel":
					return t(
						tr(
							`Set the sliding bevel to ${q.target}°`,
							`Regule a suta em ${q.target}°`,
							`Réglez la fausse équerre à ${q.target}°`,
						),
					);
				case "glue_order":
					return t(
						tr(
							"Glue-up: in what order?",
							"Colagem: em que ordem?",
							"Un collage : dans quel ordre ?",
						),
					);
				case "glue_panel":
					return t(
						tr(
							"Clamp the glued panel",
							"Aperte o painel colado",
							"Serrez le panneau collé",
						),
					);
				case "glue_pressure":
					return t(
						tr(
							"Tighten to the right pressure",
							"Aperte na pressão certa",
							"Serrez à la bonne pression",
						),
					);
				case "glue_align":
					return t(
						tr(
							"Line the clamp up with the panel",
							"Alinhe o grampo com o painel",
							"Alignez la serre sur le panneau",
						),
					);
				case "read_rule":
					return t(
						tr("Read the measurement", "Leia a medida", "Lisez la mesure"),
					);
				case "square_flip":
					return t(
						tr(
							"Is this combination square true?",
							"Este esquadro combinado está exato?",
							"Cette équerre combinée est-elle juste ?",
						),
					);
				case "square_edge":
					return t(
						tr(
							"Is this edge square to the face?",
							"Este canto está em esquadro com a face?",
							"Ce chant est-il d’équerre avec la face ?",
						),
					);
				case "diagonals":
					return t(
						tr(
							"Square the frame",
							"Esquadreje o quadro",
							"Mettez le cadre d’équerre",
						),
					);
				case "divide":
					return t(
						tr(
							"Divide the width into equal parts",
							"Divida a largura em partes iguais",
							"Divisez la largeur en parties égales",
						),
					);
				case "sharpen_order":
					return t(
						tr(
							"Sharpening a chisel: in what order?",
							"Afiar um formão: em que ordem?",
							"Affûter un ciseau : dans quel ordre ?",
						),
					);
				case "sharpen_angle":
					return t(
						tr(
							"Hold the bevel on the stone at the right angle",
							"Segure o bisel na pedra no ângulo certo",
							"Tenez le biseau sur la pierre au bon angle",
						),
					);
				case "sharpen_burr":
					return t(
						tr("Take off the burr", "Tire a rebarba", "Enlevez le morfil"),
					);
				case "flatten":
					return q.variant === "back"
						? t(
								tr(
									"Flatten the back of the chisel",
									"Aplaine as costas do formão",
									"Dressez le dos du ciseau",
								),
							)
						: t(
								tr(
									"Flatten the sole of the plane",
									"Aplaine a sola da plaina",
									"Dressez la semelle du rabot",
								),
							);
				case "burnish":
					return t(
						tr(
							"Turn the scraper’s hook with the burnisher",
							"Vire a rebarba do raspador",
							"Retournez le morfil du racloir à l’affiloir",
						),
					);
				case "saw_line":
					return t(
						tr(
							"Saw beside the line, on the waste side",
							"Serre ao lado da linha, no refugo",
							"Sciez à côté du trait, côté rebut",
						),
					);
				case "plane_pressure":
					return t(
						tr(
							"Plane without rounding the ends",
							"Aplaine sem arredondar as pontas",
							"Rabotez sans arrondir les bouts",
						),
					);
				default:
					return name;
			}
	}
}

export function toolTips(q: ToolQuestion, t: T): string[] {
	const tool = toolById(q.tool);
	if (q.kind === "tool_name" || q.kind === "tool_job")
		return [
			t(
				tr(
					"Look at its category:",
					"Veja a categoria:",
					"Regardez sa famille :",
				),
			) +
				" " +
				t(TOOL_FAMILY[tool.category]),
			t(tool.what),
		];
	if (q.kind === "tool_part")
		return [
			t(
				tr(
					"Rotate the tool to see every part.",
					"Gire a ferramenta para ver todas as peças.",
					"Faites tourner l’outil pour voir toutes les pièces.",
				),
			),
		];
	if (
		(q.game === "assemble" || q.game === "disassemble") &&
		q.tool !== "plane"
	) {
		const order = modelInfo(tool.model).assembly ?? [];
		const first = q.game === "assemble" ? order[0] : order[order.length - 1];
		return [
			t(
				q.game === "assemble"
					? tr(
							"Start with the part that sits on the base.",
							"Comece pela peça que fica na base.",
							"Commencez par la pièce qui repose sur la base.",
						)
					: tr(
							"What went on last comes off first.",
							"O último a entrar sai primeiro.",
							"La dernière pièce posée sort la première.",
						),
			),
			first
				? `${t(tr("First:", "Primeiro:", "D’abord :"))} ${partName(q.tool, first, t)}`
				: "",
		].filter(Boolean);
	}
	return GAME_TIPS[q.game]?.map((x) => t(x)) ?? [];
}

export function toolExplain(q: ToolQuestion, t: T): string {
	const tool = toolById(q.tool);
	if (q.kind === "tool_game") {
		if (
			(q.game === "assemble" || q.game === "disassemble") &&
			q.tool !== "plane"
		) {
			const order = modelInfo(tool.model).assembly ?? [];
			const seq = (q.game === "assemble" ? order : [...order].reverse()).map(
				(id) => partName(q.tool, id, t),
			);
			return `${t(tool.names)} : ${seq.join(" → ")}`;
		}
		return GAME_EXPLAIN[q.game] ? t(GAME_EXPLAIN[q.game]) : t(tool.what);
	}
	if (q.kind === "tool_part")
		return `${partName(q.tool, q.part, t)} — ${t(tool.names)}`;
	return `${t(tool.names)} — ${t(tool.what)}`;
}

const TOOL_FAMILY: Record<string, L10n> = {
	measure: tr("measuring and marking", "medir e traçar", "mesurer et tracer"),
	saw: tr("saws", "serras", "scies"),
	plane: tr("planes", "plainas", "rabots"),
	edge: tr("chisels and knives", "formões e facas", "ciseaux et couteaux"),
	scrape: tr("scraping and filing", "raspar e limar", "racler et limer"),
	strike: tr("striking", "bater", "frapper"),
	clamp: tr("clamping", "fixar", "serrer"),
	bore: tr("boring", "furar", "percer"),
	sharpen: tr("sharpening", "afiar", "affûter"),
};

const GAME_TIPS: Partial<Record<string, L10n[]>> = {
	glue_order: [
		tr(
			"You check everything without glue first.",
			"Tudo se confere sem cola primeiro.",
			"On vérifie tout sans colle d’abord.",
		),
		tr(
			"The dried glue is scraped last, before machining.",
			"A cola seca se raspa por último.",
			"La colle sèche se gratte en dernier, avant l’usinage.",
		),
	],
	glue_panel: [
		tr(
			"Each clamp presses a diamond: 45° lines from both jaws.",
			"Cada grampo pressiona um losango.",
			"Chaque serre presse un losange : des lignes à 45° depuis les deux mâchoires.",
		),
		tr(
			"Look at the first glue joint, next to the jaws: the zones must touch there.",
			"Olhe a primeira junta: as zonas devem se tocar.",
			"Regardez le premier joint, près des mâchoires : les zones doivent s’y toucher.",
		),
		tr(
			"Thick cauls widen each zone; cauls also keep the jaws from denting the edges.",
			"Calços grossos alargam as zonas.",
			"Des cales épaisses élargissent chaque zone et empêchent les mâchoires de marquer.",
		),
	],
	glue_pressure: [
		tr(
			"The clamp doesn’t close the joint; the machining does.",
			"O grampo não fecha a junta; a usinagem fecha.",
			"Ce n’est pas la serre qui ferme le joint, c’est l’usinage.",
		),
		tr(
			"Low to medium pressure (C4).",
			"Pressão leve a média.",
			"Pression faible à moyenne (C4).",
		),
	],
	glue_align: [
		tr(
			"Convex on top → raise the clamp; concave → lower it.",
			"Convexo → suba; côncavo → desça.",
			"Bombé dessus → on monte la serre ; creux → on la descend.",
		),
	],
	read_rule: [
		tr(
			"Count from the last whole number, then the ticks.",
			"Conte a partir do último número inteiro.",
			"Partez du dernier nombre entier, puis comptez les traits.",
		),
		tr(
			"In inches the shortest tick is 1/16; the half-inch tick is the longest after the inch.",
			"Em polegadas o menor traço é 1/16.",
			"En pouces, le plus petit trait vaut 1/16 ; celui du demi-pouce est le plus long après le pouce.",
		),
	],
	square_flip: [
		tr(
			"Both lines start at the same point on the straight edge.",
			"As duas linhas começam no mesmo ponto.",
			"Les deux traits partent du même point sur le chant droit.",
		),
		tr(
			"Flipping doubles the error.",
			"Virar dobra o erro.",
			"Retourner l’équerre double l’erreur.",
		),
	],
	square_edge: [
		tr(
			"The light shows where the edge is lower than the blade.",
			"A luz mostra onde o canto está mais baixo.",
			"Le jour montre où le chant est plus bas que la lame.",
		),
		tr(
			"You plane the part that touches the blade.",
			"Aplaina-se a parte que toca a lâmina.",
			"On rabote la partie qui touche la lame.",
		),
	],
	diagonals: [
		tr(
			"A rectangle has two equal diagonals.",
			"Um retângulo tem diagonais iguais.",
			"Un rectangle a deux diagonales égales.",
		),
	],
	divide: [
		tr(
			"Look for a whole number on the rule that divides easily by the number of parts.",
			"Procure um número inteiro divisível.",
			"Cherchez sur la règle un nombre entier qui se divise facilement par le nombre de parties.",
		),
		tr(
			"It must be larger than the width, so the rule is tilted.",
			"Deve ser maior que a largura.",
			"Il doit être plus grand que la largeur : la règle est donc inclinée.",
		),
	],
	assemble: [
		tr(
			"Start with what sits on the base: the frog (support).",
			"Comece pelo que fica na base: o suporte.",
			"Commencez par ce qui repose sur la base : le support.",
		),
		tr(
			"The chipbreaker goes on the iron, then its screw.",
			"O contraferro vai sobre o ferro, depois o parafuso.",
			"Le contre-fer va sur le fer, puis sa vis.",
		),
		tr(
			"The lever cap locks everything last.",
			"A tampa trava tudo por último.",
			"Le presseur bloque le tout en dernier (excentrique).",
		),
	],
	disassemble: [
		tr(
			"Undo in reverse: what went on last comes off first.",
			"Ao contrário: o último a entrar sai primeiro.",
			"À l’inverse du montage : la dernière pièce posée sort la première.",
		),
	],
	plane_depth: [
		tr(
			"Each tick on the scale is 0.1 mm.",
			"Cada traço é 0,1 mm.",
			"Chaque trait de l’échelle vaut 0,1 mm.",
		),
		tr(
			"Clockwise = more depth. Always finish by advancing the iron.",
			"Sentido horário = mais profundo. Termine sempre avançando.",
			"Sens horaire = plus de profondeur. Finissez toujours en avançant le fer (C4).",
		),
	],
	plane_lateral: [
		tr(
			"Bring the low side of the edge up until both corners project the same.",
			"Suba o lado baixo até os dois cantos saírem igual.",
			"Remontez le côté bas jusqu’à ce que les deux coins dépassent également.",
		),
	],
	chipbreaker: [
		tr(
			"Closer to the edge = the shaving breaks sooner, less tear-out.",
			"Mais perto do gume = menos arrancamento.",
			"Plus près du tranchant = le copeau se brise plus tôt, moins d’arrachements.",
		),
		tr(
			"It must never pass the edge.",
			"Nunca pode passar do gume.",
			"Il ne doit jamais dépasser le tranchant.",
		),
		tr(
			"The guide says 1/32 to 1/16 in (1.58 mm or less).",
			"O guia diz 1/32 a 1/16 pol.",
			"Le guide dit de 1/32 à 1/16 po (1,58 mm ou moins).",
		),
	],
	gauge: [
		tr(
			"Read the rule at the fence’s face.",
			"Leia a régua na face da guia.",
			"Lisez la règle à la face de la tête.",
		),
	],
	bevel: [
		tr(
			"The numbers on the protractor go every 15°.",
			"Os números vão de 15 em 15°.",
			"Les chiffres du rapporteur vont de 15 en 15°.",
		),
	],
	sharpen_angle: [
		tr(
			"Too low, the edge is fragile; too steep, it cuts badly.",
			"Baixo demais, o gume é frágil; alto demais, corta mal.",
			"Trop bas, le tranchant est fragile ; trop redressé, il coupe mal.",
		),
		tr(
			"The bevel is about twice the blade’s thickness long.",
			"O bisel tem cerca de duas vezes a espessura da lâmina.",
			"Le biseau est long d’environ deux fois l’épaisseur de la lame.",
		),
		tr(
			"The guide says 25 to 30°.",
			"O guia diz 25 a 30°.",
			"Le guide dit de 25 à 30°.",
		),
	],
	sharpen_order: [
		tr(
			"Shape first, refine after.",
			"Primeiro formar, depois refinar.",
			"On façonne d’abord, on affine ensuite.",
		),
		tr(
			"From the most aggressive abrasive to the finest.",
			"Do abrasivo mais agressivo ao mais fino.",
			"Du plus agressif au plus fin.",
		),
	],
	sharpen_burr: [
		tr(
			"The burr is on the flat face.",
			"A rebarba fica na face plana.",
			"Le morfil est sur la face plate.",
		),
		tr(
			"Don’t change the bevel to remove it.",
			"Não mude o bisel para tirá-la.",
			"On ne touche pas au biseau pour l’enlever.",
		),
	],
	flatten: [
		tr(
			"Press in the middle, long even strokes.",
			"Pressione no meio, passadas longas.",
			"Appuyez au centre, par longues passes régulières.",
		),
	],
	burnish: [
		tr("Barely tilted.", "Quase sem inclinação.", "À peine incliné."),
		tr("About 5° (C4).", "Cerca de 5°.", "Environ 5° (C4)."),
	],
	saw_line: [
		tr(
			"The kerf must be on the waste side, touching the line.",
			"O corte fica no refugo, encostado na linha.",
			"Le trait de scie est côté rebut, en touchant le trait.",
		),
		tr(
			"Start against your thumbnail with slow strokes; the backsaw cuts on the push.",
			"Comece encostado na unha, devagar; a serra de costas corta ao empurrar.",
			"Amorcez contre l’ongle du pouce, lentement ; la scie à dos coupe en poussant.",
		),
	],
	plane_pressure: [
		tr(
			"Knob at the start, both hands in the middle, tote at the end.",
			"Manípulo no início, as duas no meio, punho no fim.",
			"Bouton au départ, les deux au milieu, poignée à la fin.",
		),
	],
};

const GAME_EXPLAIN: Partial<Record<string, L10n>> = {
	glue_order: tr(
		"Dry fit, set the clamps (cauls included), glue thinly, clamp lightly then firmly, check flatness and diagonals, at least 30 min in the clamps (PVA at 21 °C), scrape the dried glue.",
		"Montagem a seco, ajustar grampos, colar fino, apertar, conferir, 30 min, raspar.",
		"Montage à blanc, serres réglées (cales comprises), encollage mince, serrage faible puis ferme, vérification de la planéité et des diagonales, au moins 30 min sous serres (PVA à 21 °C), grattage de la colle sèche.",
	),
	glue_panel: tr(
		"C4 p. 136-137, fig. 4.27: from each jaw, 45° lines; the pressed zones must slightly overlap at the first glue joint. Too few clamps → thicker cauls.",
		"Linhas a 45° de cada mordente; as zonas devem se sobrepor na 1ª junta.",
		"C4 p. 136-137, fig. 4.27 : depuis chaque mâchoire, des lignes à 45° ; les zones pressées doivent se chevaucher légèrement au premier joint. Pas assez de serres → des cales plus épaisses.",
	),
	glue_pressure: tr(
		"Low to medium pressure: if it takes a lot of pressure to close a joint, the glue will give way later (C4 fig. 4.30).",
		"Pressão leve a média; se precisar de muita pressão, a cola cederá.",
		"Pression faible à moyenne : s’il faut beaucoup de pression pour fermer un joint, la colle cédera plus tard (C4 fig. 4.30).",
	),
	glue_align: tr(
		"The screw must be in line with the thickness (C4 fig. 4.28, 4.36).",
		"O parafuso deve ficar no eixo da espessura.",
		"La vis doit être dans l’axe de l’épaisseur (C4 fig. 4.28, 4.36).",
	),
	read_rule: tr(
		"The tape and the steel rule are the main measuring tools (C3); in the shop, inches are read to the 1/16.",
		"A trena e a régua são os instrumentos principais.",
		"Le ruban et la règle de métal sont les principaux instruments (C3) ; à l’atelier, on lit les pouces au 1/16.",
	),
	square_flip: tr(
		"C4 p. 38: along a straight edge, mark along the blade, flip the square and mark again from the same point: the lines must coincide. The gap between them is twice the error.",
		"Trace, vire o esquadro e trace de novo: as linhas devem coincidir; a diferença é o dobro do erro.",
		"C4 p. 38 : contre un chant bien droit, on trace le long de la lame, on retourne l’équerre et on retrace du même point : les traits doivent coïncider. Leur écart vaut deux fois l’erreur.",
	),
	square_edge: tr(
		"Stock on the reference face, blade on the edge: no light means square; otherwise plane the high side.",
		"Esquadro na face de referência: sem luz = esquadro.",
		"Bras sur la face de référence, lame sur le chant : pas de jour, c’est d’équerre ; sinon on rabote le côté haut.",
	),
	diagonals: tr(
		"C4 p. 139-140: a glued-up frame is square when its diagonals are equal.",
		"Um quadro está em esquadro quando as diagonais são iguais.",
		"C4 p. 139-140 : un cadre collé est d’équerre quand ses diagonales sont égales.",
	),
	divide: tr(
		"C4 p. 47: zero on one edge, tilt the rule until a number divisible by the parts lands on the other edge (8 in → 9 in / 3: marks at 3 and 6).",
		"Zero numa borda, incline até um número divisível na outra.",
		"C4 p. 47 : zéro sur une rive, on incline la règle jusqu’à un nombre divisible sur l’autre rive (8 po → 9 po / 3 : repères à 3 et 6).",
	),
	assemble: tr(
		"Frog on the body, iron bevel down, chipbreaker and its screw on the iron, then the lever cap.",
		"Rã no corpo, ferro com bisel para baixo, contraferro e parafuso no ferro, depois a tampa.",
		"Support sur la base, fer biseau dessous, contre-fer et sa vis sur le fer, puis le presseur (on referme l’excentrique).",
	),
	disassemble: tr(
		"Lever cap, chipbreaker screw, chipbreaker, iron, frog.",
		"Tampa, parafuso, contraferro, ferro, suporte.",
		"Presseur, vis du contre-fer, contre-fer, fer, support. Ne dévissez jamais complètement la vis du contre-fer (C4).",
	),
	plane_depth: tr(
		"A fine finishing cut is a few hundredths to a tenth of a millimetre; roughing takes more.",
		"Um corte de acabamento é de centésimos a um décimo de milímetro.",
		"Une passe de finition fait de quelques centièmes à un dixième de millimètre ; le dégrossissage prend plus.",
	),
	plane_lateral: tr(
		"A skewed edge cuts a wedge-shaped shaving and a stepped surface.",
		"Um gume torto tira apara em cunha.",
		"Un tranchant de travers lève un copeau en biseau et laisse des marches.",
	),
	chipbreaker: tr(
		"The chipbreaker bends and breaks the shaving right after the cut, limiting tear-out.",
		"O contraferro quebra a apara logo após o corte.",
		"Le contre-fer plie et brise le copeau juste après la coupe, ce qui limite les arrachements.",
	),
	gauge: tr(
		"Always run the fence against the reference face or edge.",
		"Sempre apoie a guia na face de referência.",
		"Appuyez toujours la tête contre la face ou le chant de référence.",
	),
	bevel: tr(
		"Lock the wing nut, then check the angle again before marking.",
		"Aperte a borboleta e confira o ângulo.",
		"Serrez l’écrou papillon, puis revérifiez l’angle avant de tracer.",
	),
	sharpen_angle: tr(
		"Grind the bevel at 25–30° (cool it often in water: a blued edge has lost its temper), hone it on the oil stone coarse then fine until a burr forms, then remove the burr with the back flat on the fine side.",
		"Esmerilhe o bisel a 25–30° (resfrie sempre), afie na pedra grossa e depois fina até formar a rebarba, e tire-a com as costas planas.",
		"On meule le biseau à 25–30° (en refroidissant souvent dans l’eau : un tranchant bleui a perdu sa trempe), on l’affûte sur la pierre à l’huile, côté grossier puis fin, jusqu’au morfil, puis on l’enlève dos à plat sur le côté fin.",
	),
	flatten: tr(
		"A flat sole (or back) is the reference for everything the tool cuts. (Lapping a sole is common practice, not described in the C4 guide.)",
		"Uma sola plana é a referência de tudo que a ferramenta corta.",
		"Une semelle (ou un dos) plane est la référence de tout ce que l’outil coupe. (Rodage courant en atelier, non décrit dans le guide C4.)",
	),
	burnish: tr(
		"A square, polished edge is turned into a small hook by the burnisher: that hook takes the shavings.",
		"O brunidor vira a rebarba que tira as aparas.",
		"Le brunissoir retourne un petit crochet sur le chant dressé : c’est lui qui lève les copeaux.",
	),
	saw_line: tr(
		"Sawing on the waste side keeps the line: the part stays at its exact size.",
		"Serrar no refugo preserva a medida.",
		"Scier côté rebut conserve le trait : la pièce garde sa cote exacte.",
	),
	plane_pressure: tr(
		"Wrong pressure at the ends makes the plane dip off the board: the ends get rounded.",
		"Pressão errada nas pontas arredonda a tábua.",
		"Une mauvaise pression aux bouts fait plonger le rabot : les bouts s’arrondissent.",
	),
};
