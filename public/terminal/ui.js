const TIME_TO_USE_THE_TERMINAL = 10;
const TERMINAL_TIME_PER_PLAYER = 25;
const t_per_player = { 1: 0, 2: 0 };
let terminal_triggered = null;

function terminal_el(player) {
	return document.getElementById(player === 1 ? "terminal-left" : "terminal-right");
}

function what_is_the_terminal_side() {
	players.forEach(p => {
		terminal_el(p.id).dataset.side = p.side;
	});
}

function update_budget_bar(player) {
	const box = terminal_el(player);
	const left = clamp(t_per_player[player], 0, TERMINAL_TIME_PER_PLAYER);
	box.querySelector(".term-budget-fill").style.width =
		(left / TERMINAL_TIME_PER_PLAYER) * 100 + "%";
	box.classList.toggle("low", left <= 5);
}

function flash_budget(player) {
	const flash = terminal_el(player).querySelector(".term-flash");
	const left = Math.max(0, Math.ceil(t_per_player[player]));

	flash.querySelector(".term-flash-num").textContent = left + "s";
	flash.querySelector(".term-flash-label").textContent =
		left > 0 ? "terminal time left" : "terminal locked";

	flash.classList.remove("show");
	void flash.offsetWidth;          
	flash.classList.add("show");
}

function start_terminal_overlay() {
	context.fillStyle = "rgba(0, 0, 0, 0.65)";
	context.fillRect(0, 0, board_w, board_h);

	context.save();
	context.textAlign = "center";
	context.textBaseline = "middle";
	context.fillStyle = "white";
	context.font = "bold 50px TerminusBold";
	context.fillText("Terminal " + terminal_triggered.player, board_w / 2, board_h / 2 - 40);

	context.font = "40px Terminus";
	context.fillStyle = "#43f3d0";
	context.fillText(Math.ceil(terminal_triggered.left) + "s", board_w / 2, board_h / 2 + 20);

	context.font = "24px Terminus";
	context.fillStyle = "grey";
	context.fillText("Escape to restore", board_w / 2, board_h / 2 + 70);
	context.restore();
}

function open_terminal(player) {
	if (!context || terminal_triggered !== null || winner !== null) return;
	if (t_per_player[player] > 0) return;

	terminal_triggered = { player, left: TIME_TO_USE_THE_TERMINAL };
	Object.keys(keys).forEach(k => keys[k] = false);

	const box = terminal_el(player);
	const input = box.querySelector(".term-input");
	box.classList.add("active");
	input.disabled = false;
	input.focus();
}

function close_terminal() {
	const t = terminal_triggered;

	document.querySelectorAll(".terminal").forEach(el => el.classList.remove("active"));
	document.querySelectorAll(".term-input").forEach(i => i.disabled = true);
	if (document.activeElement) document.activeElement.blur();
	Object.keys(keys).forEach(k => keys[k] = false);
	terminal_triggered = null;

	if (t) { // start the 25 sec timer per terminal
		t_per_player[t.player] = TERMINAL_TIME_PER_PLAYER;
		draw_cooldown(t.player);
	}
}

function tick_cooldowns(dt) {
	[1, 2].forEach(p => {
		if (t_per_player[p] <= 0) return;
		t_per_player[p] = Math.max(0, t_per_player[p] - dt);
		draw_cooldown(p);
	});
}

const cd_ui = {};
[1, 2].forEach(p => {
	const box = terminal_el(p);
	cd_ui[p] = {
		box,
		num: box.querySelector(".term-flash-num"),
		fill: box.querySelector(".term-budget-fill"),
		sec: -1, ratio: -1, cooling: null, low: null,
	};
});

// some fixes to fps hanging
function draw_cooldown(player) {
	const ui = cd_ui[player];
	const left = t_per_player[player];
	const cooling = left > 0;
	const low = cooling && left <= 5;
	const sec = Math.ceil(left);
	const ratio = Math.round((left / TERMINAL_TIME_PER_PLAYER) * 100) / 100;

	if (cooling !== ui.cooling) { ui.box.classList.toggle("cooling", cooling); ui.cooling = cooling; }
	if (low !== ui.low)         { ui.box.classList.toggle("low", low);         ui.low = low; }
	if (sec !== ui.sec)         { ui.num.textContent = sec + "s";              ui.sec = sec; }
	if (ratio !== ui.ratio)     { ui.fill.style.transform = "scaleX(" + ratio + ")"; ui.ratio = ratio; }
}
