// logic for the main mneu
"use strict";
const MODES = [
	{ id: "locally", label: "mode_locally", create: (canvas) => new LocalGame(canvas) },
	{ id: "ai-mode", label: "mode_ai",      create: (canvas) => new AiGame(canvas) },
];

function start_game(mode_id) {
	const mode = MODES.find(m => m.id === mode_id);
	if (!mode) return;
	if (game) game.stop();

	resume_audio();                                           
	document.querySelector(".center").style.display = "none";
	document.getElementById("screen").style.display = "flex";

	game = mode.create(document.getElementById("board"));    
	game.start();
}

let previewed = MODES[0].id;

function render_rules() {
	const dict = translations[current_lang] || translations.en;
	const mode = MODES.find(m => m.id === previewed);
	const item = (html, cls = "") => `<li${cls ? ` class="${cls}"` : ""}>${html}</li>`;

	document.getElementById("rules-list").innerHTML =
		dict.rules.general.map(r => item(r)).join("") +
		item(t(mode.label), "rules-head") +
		(dict.rules[mode.id] || []).map(r => item(r)).join("");
}

function init_menu() {
	const options = document.querySelectorAll(".either-option");

	function choose(option) {
		options.forEach(o => {
			o.setAttribute("aria-checked", "false");
			o.classList.remove("selected");
		});
		option.setAttribute("aria-checked", "true");
		option.classList.add("selected");
		start_game(option.dataset.mode);
	}

	options.forEach(option => {
		option.addEventListener("click", () => choose(option));
		option.addEventListener("keydown", e => {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				choose(option);
			}
		});
		for (const ev of ["mouseenter", "focus"]) {
			option.addEventListener(ev, () => { previewed = option.dataset.mode; render_rules(); });
		}
	});

	document.addEventListener("app:language", render_rules);   
	render_rules();                                           
}

function init_terminal_inputs() {
	document.querySelectorAll(".term-input").forEach(input => {
		const player = input.closest(".terminal").id === "terminal-left" ? 1 : 2;

		input.addEventListener("keydown", e => {
			e.stopPropagation();                               // typing must never move a paddle
			if (e.key === "Escape") close_terminal();
			else if (e.key === "Enter") {
				const line = input.value;
				input.value = "";
				print(player, "> " + line);
				run_command(player, line);
			}
		});
		input.addEventListener("keyup", e => e.stopPropagation());
	});
}

init_menu();
init_terminal_inputs();
document.addEventListener("DOMContentLoaded", () => initial_music_call());
