"use strict";
const translations = {
	en: {
		lang_name: "EN",
		lang_label: "Change language",
		lang_hint: "translate",
		title: "Retro Arcade",

		nothing: "nothing to do",

		question: "How would you like to play?",
		mode_locally: "locally",
		mode_ai: "ai-mode",

		rules_title: "Rules",
		rules: {
			general: [
				"the game ends when either side reaches 10 points.",
				"an open terminal freezes the game for 20 seconds. after that it recharges for 25 seconds.",
				"close the terminal early with <kbd>Esc</kbd>.",
				"general syntax: command = &lt;value&gt; or command &lt;value&gt;",
				"type <kbd>help</kbd> to list all commands.",
				"be careful with <kbd>sudo</kbd>."
			],
			"locally": [
				"player 1: <kbd>W</kbd> <kbd>S</kbd> to move, <kbd>E</kbd> opens the terminal.",
				"player 2: <kbd>Up</kbd> <kbd>Down</kbd> to move, <kbd>1</kbd> on the numpad opens the terminal."
			],
			"ai-mode": [
				"you: <kbd>W</kbd> <kbd>S</kbd> to move, <kbd>E</kbd> opens your terminal.",
				"the AI controls the other paddle and has no terminal. your commands affect it too."
			]
		},

		terminal: "TERMINAL",
		player: "PLAYER {n}",
		you: "YOU",
		ai: "AI",
		winner: "{name} has won!",
		winner_you: "you win!",
		winner_ai: "the AI wins!",
		play_again: "Press Enter to play again",
		terminal_open: "Terminal {n}",
		terminal_close: "Escape to restore",

		cmd_not_found: "{n}: command not found",

		cmd_help: "list all commands",

		usage_enemy_speed: "usage: enemy_speed <value> or enemy_speed = <value>",
		cmd_enemy_speed: "change your enemy's speed.\n\tsyntax: enemy_speed <value> or enemy_speed = <value>",
		enemy_speed_set: "enemy's speed is set to {n} px/s",

		split_set: "{n} balls were spawned",
		cmd_split: "spawn fake balls for a few seconds.\n\tsyntax: split <amount>",

		cmd_swap: "swap paddles",
		swap_done: "paddles swapped",

		cmd_reverse_ball: "reverse ball's trajectory.\n\tsyntax: reverse_ball true",
		reverse_done: "ball's trajectory was inverted",

		usage_ball: "usage: ball <value> or ball = <value>",
		ball_set: "ball's speed was changed to {n} px/s",
		cmd_ball: "set the ball's speed for a few seconds.\n\tsyntax: ball <value> or ball = <value>",

		usage_speed: "usage: speed <value> or speed = <value>",
		speed_set: "paddle speed set to {n} px/s",
		cmd_speed: "set your paddle's speed for a few seconds.\n\tsyntax: speed <value> or speed = <value>",

		sudo_what: "sudo: what?",
		sudo_permission_denied: "permission denied. this incident will be handled accordingly!",
		cmd_sudo: "doubles the power of a command.\n\tsyntax: sudo <command> <value>",

		header_text: "Current song",
	},

	it: {
		lang_name: "IT",
		lang_label: "Cambia lingua",
		lang_hint: "traduci",
		title: "Retro Arcade",

		nothing: "niente da fare",

		question: "Come vuoi giocare?",
		mode_locally: "in locale",
		mode_ai: "modalità ia",

		rules_title: "Regole",
		rules: {
			general: [
				"la partita finisce quando un lato raggiunge 10 punti.",
				"un terminale aperto ferma il gioco per 20 secondi. poi si ricarica per 25 secondi.",
				"chiudi il terminale in anticipo con <kbd>Esc</kbd>.",
				"sintassi generale: comando = &lt;valore&gt; oppure comando &lt;valore&gt;",
				"scrivi <kbd>help</kbd> per vedere tutti i comandi.",
				"fai attenzione a <kbd>sudo</kbd>."
			],
			"locally": [
				"giocatore 1: <kbd>W</kbd> <kbd>S</kbd> per muoversi, <kbd>E</kbd> apre il terminale.",
				"giocatore 2: <kbd>Su</kbd> <kbd>Giù</kbd> per muoversi, <kbd>1</kbd> sul tastierino numerico apre il terminale."
			],
			"ai-mode": [
				"tu: <kbd>W</kbd> <kbd>S</kbd> per muoverti, <kbd>E</kbd> apre il tuo terminale.",
				"l'IA controlla l'altra racchetta e non ha un terminale. i tuoi comandi influenzano anche lei."
			]
		},

		terminal: "TERMINALE",
		player: "GIOCATORE {n}",
		you: "TU",
		ai: "IA",
		winner: "{name} ha vinto!",
		winner_you: "hai vinto!",
		winner_ai: "vince l'IA!",
		play_again: "Premi Invio per rigiocare",
		terminal_open: "Terminale {n}",
		terminal_close: "Esc per chiudere",

		cmd_not_found: "{n}: comando non trovato",

		cmd_help: "elenca tutti i comandi",

		usage_enemy_speed: "uso: enemy_speed <valore> oppure enemy_speed = <valore>",
		cmd_enemy_speed: "modifica la velocità del nemico.\n\tsintassi: enemy_speed <valore> oppure enemy_speed = <valore>",
		enemy_speed_set: "la velocità del nemico è impostata a {n} px/s",

		split_set: "{n} palline create",
		cmd_split: "crea palline finte per qualche secondo.\n\tsintassi: split <quantità>",

		cmd_swap: "scambia le racchette",
		swap_done: "racchette scambiate",

		cmd_reverse_ball: "inverte la traiettoria della palla.\n\tsintassi: reverse_ball true",
		reverse_done: "la traiettoria della palla è stata invertita",

		usage_ball: "uso: ball <valore> oppure ball = <valore>",
		ball_set: "la velocità della palla è stata cambiata a {n} px/s",
		cmd_ball: "imposta la velocità della palla per qualche secondo.\n\tsintassi: ball <valore> oppure ball = <valore>",

		usage_speed: "uso: speed <valore> oppure speed = <valore>",
		speed_set: "velocità della racchetta impostata a {n} px/s",
		cmd_speed: "imposta la velocità della tua racchetta per qualche secondo.\n\tsintassi: speed <valore> oppure speed = <valore>",

		sudo_what: "sudo: cosa?",
		sudo_permission_denied: "autorizzazione negata. questo incidente verrà gestito come previsto!",
		cmd_sudo: "raddoppia la potenza di un comando.\n\tsintassi: sudo <comando> <valore>",

		header_text: "Canzone attuale",
	}
};

const LANG_KEY = "arcade_lang";
const HINT_KEY = "arcade_lang_hint_done";
let current_lang = "en";
// my beloved hashmap
function t(key, vars = {}) {
	const dict = translations[current_lang] || translations.en;
	let text = dict[key] ?? translations.en[key] ?? key;
	for (const [name, value] of Object.entries(vars)) {
		text = text.replaceAll("{" + name + "}", value);
	}
	return text;
}

const player_label = (p) => (game ? game.label(p) : t("player", { n: p.id }));

function storage_get(key) { try { return localStorage.getItem(key); } catch { return null; } }
function storage_set(key, value) { try { localStorage.setItem(key, value); } catch {} }

function apply_language() {
	document.documentElement.lang = current_lang;
	document.title = t("title");

	document.querySelectorAll("[data-i18n]").forEach(el => {
		el.textContent = t(el.dataset.i18n);
	});

	document.getElementById("lang-code").textContent = translations[current_lang].lang_name;
	document.getElementById("lang-btn").setAttribute("aria-label", t("lang_label"));

	document.dispatchEvent(new Event("app:language"));
}

function set_language(code) {
	if (!translations[code]) return;
	current_lang = code;
	storage_set(LANG_KEY, code);
	apply_language();
}

function next_language() {
	const codes = Object.keys(translations);
	set_language(codes[(codes.indexOf(current_lang) + 1) % codes.length]);
}

function init_language() {
	const saved = storage_get(LANG_KEY);
	if (saved && translations[saved]) current_lang = saved;

	const wrap = document.getElementById("lang-wrap");
	if (storage_get(HINT_KEY)) wrap.classList.add("used");

	document.getElementById("lang-btn").addEventListener("click", () => {
		next_language();
		wrap.classList.add("used");
		storage_set(HINT_KEY, "1");
	});

	apply_language();
}

init_language();
