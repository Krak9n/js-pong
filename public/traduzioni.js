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
		rules: [
			"the game ends when either player reaches 10 points.",
			"each player has a terminal. player 1 opens it with <kbd>E</kbd>, player 2 with <kbd>1</kbd> on the numpad.",
			"an open terminal freezes the game for 10 seconds. after that it recharges for 25 seconds.",
			"close the terminal early with <kbd>Esc</kbd>.",
			'general syntax: command = &lt;value&gt; or command &lt;value&gt;',
			"type <kbd>help</kbd> to list all commands.",
			"be careful with <kbd>sudo</kbd>.",
		],

		terminal: "TERMINAL",
		player: "PLAYER {n}",
		winner: "{name} has won!",
		play_again: "Press Enter to play again",
		terminal_open: "Terminal {n}",
		terminal_close: "Escape to restore",

		// has to be changed
		cmd_help: "list all commands",
		
		usage_enemy_speed: "usage: enemy_speed <value> or enemy_speed = <value>",
		cmd_enemy_speed: "change your enemy's speed.\n\tsyntax: enemy_speed <value> or enemy_speed = <value>",
		enemy_speed_set: "enemy's speed is set to {n}",
		
		split_set: "{n} balls were spawned",
		cmd_split: "spawn fake balls for a few seconds",

		cmd_swap: "swap paddles",
		swap_done: "paddles swapped",

		cmd_reverse_ball: "reverse ball's trajectory.\n\tsyntax: reverse_ball <true or false> or reverse_ball = <true or false>", 
		reverse_done: "ball's trajectory was inverted",
		
		usage_ball: "usage: ball <value> or ball = <value>",
		ball_set: "ball's speed was changed to {n} px/s",
		cmd_ball: "set the ball's speed for a few seconds.\n\tsyntax: ball <value> or ball = <value>",      

		// speed stuff
		usage_speed: "usage: speed <speed> or speed = <speed>",
		speed_set: "paddle speed set to {n} px/s",
		cmd_speed: "set your paddle's speed for a few seconds.\n\tsyntax: speed <value> or speed = <value>",

		sudo_what: "sudo: what?",
		sudo_not_found: "{n}: command not found",
		sudo_permission_denied: "permission denied. this incident will be handled accordingly!",
		cmd_sudo: "doubles power of a command.\n\tsyntax: sudo <command> or sudo <command> = <value>",

		// music
		header_text: "Current song", // fix its style later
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
		rules: [
			"la partita finisce quando un giocatore raggiunge 10 punti.",
			"ogni giocatore ha un terminale. il giocatore 1 lo apre con <kbd>E</kbd>, il giocatore 2 con <kbd>1</kbd> sul tastierino numerico.",
			"un terminale aperto ferma il gioco per 10 secondi. poi si ricarica per 25 secondi.",
			"chiudi il terminale in anticipo con <kbd>Esc</kbd>.",
			'sintassi generale: comando = &lt;valore&gt; oppure comando &lt;valore&gt;',
			"scrivi <kbd>help</kbd> per vedere tutti i comandi.",
			"fai attenzione a <kbd>sudo</kbd>."
		],

		terminal: "TERMINALE",
		player: "GIOCATORE {n}",
		winner: "{name} ha vinto!",
		play_again: "Premi Invio per rigiocare",
		terminal_open: "Terminale {n}",
		terminal_close: "Esc per chiudere",

		cmd_help: "elenca tutti i comandi",

		usage_enemy_speed: "uso: enemy_speed <valore> oppure enemy_speed = <valore>",
		cmd_enemy_speed: "modifica la velocità del nemico. \n\tsintassi: enemy_speed <valore> o enemy_speed <valore>",
        enemy_speed_set: "la velocità del nemico è impostata su {n}",
		
		split_set: "{n} palle create",
		cmd_split: "crea palline finte per qualche secondo",

		cmd_swap: "scambia le racchette",
		swap_done: "racchete scambiate",

		cmd_reverse_ball: "invertire la traiettoria della palla.\n\tsintassi: reverse_ball <true o false> o reverse_ball = <true o false>",
		reverse_done: "la traiettoria della palla si è invertita",

		usage_ball: "uso: ball <valore> oppure ball = <valore>",
		ball_set: "la velocita di palla e' stata cambiata a {n} px/s",
		cmd_ball: "imposta la velocità della palla per qualche secondo.\n\tsintassi: ball <valore> o ball = <valore>",   

		usage_speed: "uso: speed <valore> oppure speed = <valore>",
		speed_set: "velocità della racchetta impostata a {n} px/s",
		cmd_speed: "imposta la velocità della tua racchetta per qualche secondo.\n\tsintassi: speed 600 o speed = <valore>",
		
		sudo_what: "sudo: cosa?",
		sudo_not_found: "{n}: commando non trovato",
		sudo_permission_denied: "autorizzazione negata. questo incidente verrà gestito come previsto!",
		cmd_sudo: "raddoppia la potenza di un comando.\n\tsintassi: sudo <commando>",

		header_text: "Canzone attuale", // what
	}
};

const LANG_KEY = "arcade_lang";
const HINT_KEY = "arcade_lang_hint_done";
let current_lang = "en";

// a sort of hash map
function t(key, vars = {}) {
	const dict = translations[current_lang] || translations.en;
	let text = dict[key] ?? translations.en[key] ?? key;
	for (const [name, value] of Object.entries(vars)) {
		text = text.replaceAll("{" + name + "}", value);
	}
	return text;
}

// figure out the player 
const player_label = (p) => t("player", { n: p.id });

function storage_get(key) { try { return localStorage.getItem(key); } catch { return null; } }
function storage_set(key, value) { try { localStorage.setItem(key, value); } catch {} }

function apply_language() {
	const dict = translations[current_lang];

	document.documentElement.lang = current_lang;
	document.title = t("title");

	document.querySelectorAll("[data-i18n]").forEach(el => {
		el.textContent = t(el.dataset.i18n);
	});

	document.getElementById("rules-list").innerHTML =
		dict.rules.map(rule => "<li>" + rule + "</li>").join("");

	document.getElementById("lang-code").textContent = dict.lang_name;
	document.getElementById("lang-btn").setAttribute("aria-label", t("lang_label"));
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
