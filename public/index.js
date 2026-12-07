const keys = {};
const PADDLE_SPEED = 360; 
const MAX_FRAME_DT = 0.05;
const MAX_SUBSTEP = 1 / 240;
let prev_time = null;
const SCORE_TO_WIN = 10;
let winner = null;
let fps_count = 0, fps_start = 0, fps_text = "";
let static_layer = null;

// fonts
const terminus = new FontFace("Terminus", "url(public/assets/fonts/terminus/Terminus.ttf)");
const terminus_italic = new FontFace("TerminusItalic",
									 "url(public/assets/fonts/terminus/Terminus-Italic.ttf)");
const terminus_bold = new FontFace("TerminusBold", "url(public/assets/fonts/terminus/Terminus-Bold.ttf)");
const terminus_bold_italic = new FontFace(
	"TerminusBoldItalic",
	"url(public/assets/fonts/terminus/Terminus-Bold-Italic.ttf)"
);
async function load_fonts() {
	const t_loaded = await terminus.load();
	const ti_loaded = await terminus_italic.load();
	const tbi_loaded = await terminus_bold_italic.load();
	const tb_loaded = await terminus_bold.load();
	document.fonts.add(t_loaded);
	document.fonts.add(ti_loaded);
	document.fonts.add(tbi_loaded);
	document.fonts.add(tb_loaded);
}

const clamp = (value, min, max) => { 
	return Math.max(min, Math.min(max, value));
}

const game_mode = [
	"locally",
	"ai-mode",
];
let board, context, finish = false, paused = false;
let board_w = 900, board_h = 700;
let player_w = 10, player_h = 50;

const ac = new (window.AudioContext || window.webkitAudioContext)();
let beep_buffer = null;

fetch("public/assets/03_Combat_Weapons/bow_release.wav")
	.then(r => r.arrayBuffer())
	.then(b => ac.decodeAudioData(b))
	.then(buf => { beep_buffer = buf; });

let players = [
	{
		id: 1, name: "PLAYER 1", score: 0,
		up: ["w", "W"], down: ["s", "S"],
		side: "left",
		x: 0, y: (board_h - player_h) / 2,
		width: player_w, height: player_h,
		velocity: 0, score: 0,
	},
	{
		id: 2, name: "PLAYER 2", score: 0,
		up: ["ArrowUp"], down: ["ArrowDown"],
		side: "right",
		x: board_w - 10, y: (board_h - player_h) / 2,
		width: player_w, height: player_h,
		velocity: 0, score: 0,
	}
];
const on_side = (side) => players.find(p => p.side === side);

let ball_w = 10, ball_h = 10;
let ball = {
	x: board_w / 2,
	y: board_h / 2,
	width: ball_w,
	height: ball_h,
	velocity_x: 360,
	velocity_y: (Math.random() * 240 - 120)
}

// initial
function play_locally() {
	initial_render();
}

function initial_render() {
	board = document.getElementById("board");
	board.height = board_h;
	board.width = board_w;
	context = board.getContext("2d", { alpha: false });
	build_static_layer();
	//reset_music_track_and_start_again();
	randomize_ball_velocity(ball);
	start_basic_countdown(); // add text here later

	load_fonts()
		.catch(err => console.warn("Failed to load fonts. Fallbacking", err))
		.finally(() => requestAnimationFrame(frame_update));
}

function build_static_layer() {
	static_layer = document.createElement("canvas");
	static_layer.width = board_w;
	static_layer.height = board_h;
	const c = static_layer.getContext("2d");
	c.fillStyle = "#05070b";
	c.fillRect(0, 0, board_w, board_h);
	c.fillStyle = "grey";
	for (let i = 0; i < board_h; i += 25) c.fillRect(board_w / 2 + 5, i, 5, 15);
}

function clear_board() {
	context.drawImage(static_layer, 0, 0);  
}

// keys listen
document.addEventListener("keydown", (e) => {
	if (e.key === "ArrowUp" || e.key === "ArrowDown") e.preventDefault();
	keys[e.key] = true;
	if (winner !== null && (e.key === "Enter" || e.key === " ")) restart_from_zero();

	if (e.repeat) return;
	if (e.code === "KeyE") { e.preventDefault(); open_terminal(1); }
	if (e.code === "Numpad1") { e.preventDefault(); open_terminal(2); }
});
document.addEventListener("keyup", (e) => { keys[e.key] = false; });

document.querySelectorAll(".term-input").forEach(input => {
	const player = input.closest(".terminal").id === "terminal-left" ? 1 : 2;
	
	input.addEventListener("keydown", e => {
		e.stopPropagation();
		if (e.key === "Escape") close_terminal();
		if (e.key === "Enter") {
			const line = input.value;
			input.value = "";
			print(player, "> " + line);
			run_command(player, line);
		}
	});
	input.addEventListener("keyup", e => e.stopPropagation());
});

document.addEventListener('DOMContentLoaded', function() {
	initial_music_call();
	const options = document.querySelectorAll('.either-option');
	options.forEach(option => {
		option.addEventListener('click', handle_selection);
		option.addEventListener('keydown', function(event) {
			if (event.key === 'Enter' || event.key === ' ') {
				event.preventDefault();
				handle_selection(event);
			}
		});
	});
});

function play_beep() {
	if (!beep_buffer) return;
	const src = ac.createBufferSource();
	src.buffer = beep_buffer;
	src.connect(ac.destination);
	src.start();
}

function handle_selection(event) {
	const selected = event.currentTarget;

	document.querySelectorAll('.either-option').forEach(option => {
		option.setAttribute('aria-checked', 'false');
		option.classList.remove('selected');
	});

	selected.setAttribute('aria-checked', 'true');
	selected.classList.add('selected');
	const mode = selected.dataset.mode;

	document.querySelector(".center").style.display = "none";
	const gm = document.getElementById("screen");
	gm.style.display = "flex";

	if (mode === game_mode[0]) play_locally();
	else if (mode === game_mode[1]) play_locally_alone();
}

// for now just does the same thing as the normal one
function play_locally_alone() {
	initial_render();
}

function out_of_bounds(y) {
	return (y < 0 || y + player_h > board_h);
}

function draw_round_rect(ctx, player, round_corner, color ) {
	const x = Math.round(player.x), y = Math.round(player.y);
	ctx.fillStyle = color;
	ctx.fillRect(x, y, player.width, player.height);

	ctx.fillStyle = "#087f75";
	ctx.fillRect(x, y, 2, player.height);
	ctx.fillRect(x + player.width - 2, y, 2, player.height);
	
	ctx.fillStyle = "#c8fff5";
	ctx.fillRect(x + 3, y + 5, Math.max(1, player.width - 6), 5);
	ctx.fillRect(x + 3, y + player.height - 10, Math.max(1, player.width - 6), 5);
}

function draw_ball(ball, ctx, color) {
	ctx.fillStyle = color;
	ctx.fillRect(Math.round(ball.x), Math.round(ball.y), ball.width, ball.height);
}

function update_ball(ball, dt) {
	ball.x += ball.velocity_x * dt;
	ball.y += ball.velocity_y * dt;
}

function draw_context() {
	// redraw scores and center line
	for (const p of players) {
		draw_round_rect(context, p, 0, "white");
		const x = p.side === "left" ? board_w / 5 : board_w * 4/5 - 45;
		const name_x = p.side === "left" ? board_w / 5 - 40 : board_w * 4/5 - 80; // gotta fix later

		context.font = "45px Terminus";
		context.fillStyle = "grey";
		context.fillText(p.score, x, board.height / 4);

		context.font = "20px Terminus";
		context.fillStyle = p.id === 1 ? "#43f3d0" : "#ff4f8b";
		context.fillText(player_label(p), name_x, board.height / 4 + 28);
	}
	draw_rally(); draw_trail();
	draw_ball(ball, context, "white");

	draw_decoys();
	draw_effects_hud();
}

function update_the_state(dt) {
	move_player(dt);
	// fix this velocity logic
	update_ball(ball, dt);
	const left = on_side("left"), right = on_side("right");

	if (ball.y < 0) { 
		ball.y = 0;
		ball.velocity_y = Math.abs(ball.velocity_y);
	} else if (ball.y + ball.height > board_h) {
		ball.y = board_h - ball.height;
		ball.velocity_y = -Math.abs(ball.velocity_y); // reverse
	}

	// collisions
	if (ball.velocity_x < 0 && detect_collision(ball, left)) {
		ball.x = left.x + left.width;
		randomize_ball_velocity(ball, 1);
		set_rally(rally + 1);
		play_beep();
	} else if (ball.velocity_x > 0 && detect_collision(ball, right)) {
		ball.x = right.x - ball.width;
		randomize_ball_velocity(ball, -1);
		set_rally(rally + 1);
		play_beep();
	} 
	score_conditions(ball, left, right);

}

function score_conditions(ball, p1, p2) {
	let player1_score = p1.score, player2_score = p2.score;

	if (ball.x < 0) ++p2.score; 
	else if (ball.x + ball.width > board_w) ++p1.score;
	// game over. update later. add some winning screen idk
	if (p1.score >= SCORE_TO_WIN || p2.score >= SCORE_TO_WIN) {
		winner = (p1.score > p2.score ? p1 : p2).id; 
	} // seems reasonable
	else if (player1_score < p1.score || player2_score < p2.score) {
		start_basic_countdown(); reset();
	}

	if (ball.x < 0 || ball.x + ball.width > board_w) set_rally(0);
}

function print_the_winner() {
	const champ = players.find(p => p.score >= SCORE_TO_WIN);
	if (champ) winner = champ.id
	context.fillStyle = "rgba(0, 0, 0, 0.65)";
	context.fillRect(0, 0, board_w, board_h);

	context.save();
	context.textAlign = "center";
	context.textBaseline = "middle";
	context.fillStyle = "white";
	context.font = "bold 60px TerminusBold";
	context.fillText(t("winner", { name: player_label(players[winner - 1])}), board_w / 2, board_h / 2 - 30);
	
	context.font = "30px Terminus";
	context.fillStyle = "grey";
	context.fillText(t("play_again"), board_w / 2, board_h / 2 + 40);
	context.restore();
}

// trajectory depends on who scored. p2 always starts first.
function reset() {
	ball = {
		x : board_w / 2,
		y : (board_h - player_h) / 2,
		width : ball_w,
		height : ball_h,
	}
	for (const p of players) { // even after goal we continue to have the same logic
		p.y = (board_h - player_h) / 2;
		p.velocity = 0;
	}
	decoys.length = 0;
	randomize_ball_velocity(ball);
}

function restart_from_zero() {
	for (const p of players) {
		p.score = 0;
		p.side = p.id === 1 ? "left" : "right";
		p.x = p.side === "left" ? 0 : board_w - p.width;
		
	}
	winner = null;
	draw_cooldown(1); draw_cooldown(2);
	clear_effects();
	what_is_the_terminal_side();
	reset(); start_basic_countdown();
}

function detect_collision(a, b) {
	return a.x < b.x + b.width && // l
		a.x + a.width > b.x &&
		a.y < b.y + b.height &&
		a.y + a.height > b.y;
}
// some slop
function randomize_ball_velocity(ball, direction = Math.random() < 0.5 ? -1 : 1) {
	const speed = effect_value("ball", 300 + Math.random() * 250, ball); // 300–550 px/s
	const angle = (Math.random() * 2 - 1) * 0.9; // varied angle, about +-52°

	ball.velocity_x = direction * speed * Math.cos(angle);
	ball.velocity_y = speed * Math.sin(angle);
}

function move_player(dt) {
	for (const p of players) {
		let speed = effect_value("speed", PADDLE_SPEED, p.id);
		if (speed) {}
		else if (effect_value("enemy_speed", PADDLE_SPEED, p.id)) { // later should be changed
			console.log("enemy entered");
			speed = effect_value("enemy_speed", PADDLE_SPEED, p.id);
		}
		const dir = (p.down.some(k => keys[k]) ? 1 : 0) - (p.up.some(k => keys[k]) ? 1 : 0);
		const flip = has("invert", p.id) ? -1 : 1;
		p.velocity = dir * flip * speed;
		p.y = clamp(p.y + p.velocity * dt, 0, board_h - p.height);
	}
}

function draw_fps(now) {
	fps_count++;
	if (now - fps_start >= 500) {
		fps_text = Math.round(fps_count * 1000 / (now - fps_start)) + " fps";
		fps_count = 0;
		fps_start = now;
	}
	context.fillStyle = "grey";
	context.font = "16px Terminus";
	context.fillText(fps_text, 10, board_h - 10);
}

function frame_update(now) {
	requestAnimationFrame(frame_update);
	// recalculate for each new frame // dont touch it
	const dt = prev_time === null ? 0 : Math.min((now - prev_time) / 1000, MAX_FRAME_DT);
	prev_time = now;

	tick_cooldowns(dt);

	if (terminal_triggered !== null) {
		countdown = null;
		terminal_triggered.left -= dt;
		if (terminal_triggered.left <= 0) close_terminal();
	}
	else if (winner !== null) {
	}// to not fall into normal draw call
	else if (countdown !== null) { // armagedon begins
		countdown -= dt; 
		if (countdown <= 0) countdown = null;
	}
	else {
		tick_effects(dt);
		const steps = Math.max(1, Math.ceil(dt / MAX_SUBSTEP));
		const h = dt / steps;
		for (let i = 0; i < steps; ++i) {
			update_the_state(h);
			update_trail(h);
			if (countdown !== null || winner !== null) break;
		}
		update_decoys(dt);
	}
	draw_frame(now);
}

function draw_frame(now) {
	clear_board();
	draw_context();
	if (terminal_triggered !== null)  start_terminal_overlay();
	else if (winner !== null)         print_the_winner();
	else if (countdown !== null)      draw_countdown();
	draw_fps(now);
}
