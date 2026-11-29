const keys = {};
const PADDLE_SPEED = 360; 
let lastTime = null, online_network_instance = null;
const SCORE_TO_WIN = 10;
let winner = null;

// fonts
const terminus = new FontFace("Terminus", "url(assets/fonts/terminus/Terminus.ttf)");
const terminus_italic = new FontFace("TerminusItalic", "url(assets/fonts/terminus/Terminus-Italic.ttf)");
const terminus_bold = new FontFace("TerminusBold", "url(assets/fonts/terminus/Terminus-Bold.ttf)");
const terminus_bold_italic = new FontFace(
	"TerminusBoldItalic",
	"url(assets/fonts/terminus/Terminus-Bold-Italic.ttf)"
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
	"online"
];
let board, context, finish = false, paused = false;
let board_w = 900, board_h = 700;
let player_w = 10, player_h = 50;
var audio = new Audio('assets/beep.mp3');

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
	context = board.getContext("2d");
	//reset_music_track_and_start_again();
	console.log(index_track);
	randomize_ball_velocity(ball);
	start_basic_countdown(); // add text here later

	load_fonts()
		.catch(err => console.warn("Failed to load fonts. Fallbacking", err))
		.finally(() => requestAnimationFrame(frame_update));
}

function play_online() {
	if (online_network_instance) return;
	online_network_instance = new PeerNetwork(
		"carlo-alberto-lobby", 
		(data) => {
			console.log("Received from other player", data);
		},
		(status) => {
			console.log(status);
		}
	)
	online_network_instance.start("other");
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
	load_selection();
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

function load_selection() {
	const options = document.querySelectorAll('.either-option');
	options[0].textContent = game_mode[0];
	options[1].textContent = game_mode[1];
	options[2].textContent = game_mode[2];
}

function handle_selection(event) {
	const selected = event.currentTarget;

	document.querySelectorAll('.either-option').forEach(option => {
		option.setAttribute('aria-checked', 'false');
		option.classList.remove('selected');
	});

	selected.setAttribute('aria-checked', 'true');
	selected.classList.add('selected');
	console.log(selected.textContent.trim());

	document.querySelector(".center").style.display = "none";
	const gm = document.getElementById("screen");
	gm.style.display = "flex";

	if (selected.textContent.trim() === game_mode[0]) play_locally();
	else if (selected.textContent.trim() === game_mode[2]) play_online();
	else if (selected.textContent.trim() === game_mode[1]) play_locally_alone();
}

// for now just does the same thing as the normal one
function play_locally_alone() {
	initial_render();
}

function out_of_bounds(y) {
	return (y < 0 || y + player_h > board_h);
}

function draw_round_rect(ctx, player, round_corner, color ) {
	ctx.fillStyle = color;
	ctx.fillRect(player.x, player.y, player.width, player.height);

	ctx.fillStyle = "#087f75";
	ctx.fillRect(player.x, player.y, 2, player.height);
	ctx.fillRect(player.x + player.width - 2, player.y, 2, player.height);
	
	ctx.fillStyle = "#c8fff5";
	ctx.fillRect(player.x + 3, player.y + 5, Math.max(1, player.width - 6), 5);
	ctx.fillRect(player.x + 3, player.y + player.height - 10, Math.max(1, player.width - 6), 5);
}

function draw_ball(ball, ctx, color) {
	ctx.fillStyle = color;
	ctx.fillRect(ball.x, ball.y, ball.width, ball.height);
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
		const name_x = p.side === "left" ? board_w / 5 - 20 : board_w * 4/5 - 65;

		context.font = "45px Terminus";
		context.fillStyle = "grey";
		context.fillText(p.score, x, board.height / 4);

		context.font = "20px Terminus";
		context.fillStyle = p.id === 1 ? "#43f3d0" : "#ff4f8b";
		context.fillText(p.name, name_x, board.height / 4 + 28);
	}
	draw_ball(ball, context, "white");
	
	for (let i = 0; i < board.height; i += 25) {
		context.fillStyle = "grey";
		context.fillRect(board.width / 2 + 5, i, 5, 15);
	}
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
		audio.play().catch(() => {});
	} else if (ball.velocity_x > 0 && detect_collision(ball, right)) {
		ball.x = right.x - ball.width;
		randomize_ball_velocity(ball, -1);
		audio.play().catch(() => {});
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
	context.fillText(players[winner - 1].name + " has won!", board_w / 2, board_h / 2 - 30);
	
	context.font = "30px Terminus";
	context.fillStyle = "grey";
	context.fillText("Press Enter to play again", board_w / 2, board_h / 2 + 40);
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
		console.log(p.score, p.id);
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
	const speed = 300 + Math.random() * 250; // 300–550 px/s
	const angle = (Math.random() * 2 - 1) * 0.9; // varied angle, about +-52°

	ball.velocity_x = direction * speed * Math.cos(angle);
	ball.velocity_y = speed * Math.sin(angle);
}

function move_player(dt) {
	for (const p of players) {
		const boost = has("speed", p.id) ? 2 : 1; // later should be changed
		const dir = (p.down.some(k => keys[k]) ? 1 : 0) - (p.up.some(k => keys[k]) ? 1 : 0);
		const flip = has("invert", p.id) ? -1 : 1;
		p.velocity = dir * flip * PADDLE_SPEED * boost;
		p.y = clamp(p.y + p.velocity * dt, 0, board_h - p.height);
	}
}

function frame_update(current_time) {
	// recalculate for each new frame // dont touch it
	const dt = lastTime === null ? 0 : Math.min((current_time - lastTime) / 1000, 0.03);
	lastTime = current_time;

	context.clearRect(0, 0, board.width + 20, board.height);
	tick_cooldowns(dt);

	if (terminal_triggered !== null) {
		countdown = null;
		terminal_triggered.left -= dt;
		draw_context();
		if (terminal_triggered.left <= 0) close_terminal();
		else start_terminal_overlay();
		console.log("reached");
	}
	else if (winner !== null) {
		draw_context();
		print_the_winner();
	}
	else if (countdown !== null) { // armagedon begins
		countdown -= dt; 
		draw_context();
		if (countdown <= 0) {
			countdown = null;
			lastTime = null;
		}
		else draw_countdown();
	}
	else {
		tick_effects(dt);
		update_the_state(dt);
		update_decoys(dt);
		draw_context();
	}
	
	requestAnimationFrame(frame_update);
}
