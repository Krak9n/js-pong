// game object with board and stuff
// game.js: everything both modes share
"use strict";
// file that all modes share between aech other
function new_ball() {
	return {
		x: (BOARD_W - BALL_SIZE) / 2,
		y: (BOARD_H - BALL_SIZE) / 2,
		width: BALL_SIZE,
		height: BALL_SIZE,
		velocity_x: 0,
		velocity_y: 0,
	};
}
// some slop
function launch_ball(ball, direction = Math.random() < 0.5 ? -1 : 1) {
	const speed = effect_value("ball", 300 + Math.random() * 250);   // 300-550 px/s
	const angle = (Math.random() * 2 - 1) * 0.9;                     // about +-52 degrees
	ball.velocity_x = direction * speed * Math.cos(angle);
	ball.velocity_y = speed * Math.sin(angle);
}

function overlaps(a, b) {
	return a.x < b.x + b.width &&
		a.x + a.width > b.x &&
		a.y < b.y + b.height &&
		a.y + a.height > b.y;
}

function draw_ball(ball, ctx, color) {
	ctx.fillStyle = color;
	ctx.fillRect(Math.round(ball.x), Math.round(ball.y), ball.width, ball.height);
}

function draw_paddle(ctx, p) {
	const x = Math.round(p.x), y = Math.round(p.y);
	ctx.fillStyle = "white";
	ctx.fillRect(x, y, p.width, p.height);

	ctx.fillStyle = "#087f75";
	ctx.fillRect(x, y, 2, p.height);
	ctx.fillRect(x + p.width - 2, y, 2, p.height);

	ctx.fillStyle = "#c8fff5";
	ctx.fillRect(x + 3, y + 5, Math.max(1, p.width - 6), 5);
	ctx.fillRect(x + 3, y + p.height - 10, Math.max(1, p.width - 6), 5);
}

class Game {
	static id = "base";                  

	// build static arena on constructor call
	constructor(canvas) { 
		this.canvas = canvas;
		canvas.width = BOARD_W;
		canvas.height = BOARD_H;
		this.ctx = canvas.getContext("2d", { alpha: false });
		this.layer = Game.build_layer();         

		this.keys = {};                          
		this.abort = new AbortController();     
		this.players = this.create_players();    
		this.hotkeys = new Set(                  
			this.players.flatMap(p => [...p.controller.keys, p.terminal_key]).filter(Boolean)
		);

		this.ball = new_ball();
		this.winner = null;                  
		this.prev_time = null;
		this.raf = 0;
		this.fps = { count: 0, since: 0, text: "" };
	}

	create_players() {
		throw new Error(this.constructor.name + " must implement create_players()");
	}
	label(p) {  // albel for each plsyer
		return t("player", { n: p.id });
	}
	winner_text() {                      
		return t("winner", { name: this.label(this.player_by_id(this.winner)) });
	}

	player_by_id(id) { return this.players.find(p => p.id === id); }
	on_side(side)    { return this.players.find(p => p.side === side); }

	start() { // starts the game
		document.getElementById("screen").dataset.mode = this.constructor.id;
		this.reset_shared();
		this.reset_point();
		this.bind_input();
		start_basic_countdown();
		load_fonts()
			.catch(err => console.warn("Failed to load fonts. Falling back", err))
			.finally(() => { this.raf = requestAnimationFrame(this.frame); });
	}

	stop() {
		cancelAnimationFrame(this.raf);
		this.abort.abort();
		this.reset_shared();
	}

	restart() {
		for (const p of this.players) {
			p.score = 0;
			p.side = p.default_side;             // swaping stuff. probably shouldnt be changed
			// think abt it later
			p.x = side_x(p.side);
		}
		this.winner = null;
		this.reset_shared();
		this.reset_point();
		start_basic_countdown();
	}

	reset_shared() {
		clear_effects();
		set_rally(0);
		countdown = null;
		if (terminal_triggered !== null) close_terminal();
		t_per_player[1] = t_per_player[2] = 0; 
		draw_cooldown(1);
		draw_cooldown(2);
		what_is_the_terminal_side();
	}

	reset_point() {
		this.ball = new_ball();
		launch_ball(this.ball);
		for (const p of this.players) {
			p.y = (BOARD_H - p.height) / 2;
			p.velocity = 0;
		}
		decoys.length = 0;
	}

	bind_input() {
		const { signal } = this.abort;
		document.addEventListener("keydown", e => this.on_keydown(e), { signal });
		document.addEventListener("keyup", e => { this.keys[e.key] = false; }, { signal });
	}

	on_keydown(e) {
		if (this.winner !== null && (e.key === "Enter" || e.key === " ")) return this.restart();

		if (!this.hotkeys.has(e.key) && !this.hotkeys.has(e.code)) return;

		e.preventDefault();
		this.keys[e.key] = true;
		if (e.repeat) return;

		const owner = this.players.find(p => p.terminal_key === e.code);
		if (owner) open_terminal(owner.id);
	}

	frame = (now) => {
		this.raf = requestAnimationFrame(this.frame);    
		const dt = this.prev_time === null ? 0 : Math.min((now - this.prev_time) / 1000, MAX_FRAME_DT);
		this.prev_time = now;

		this.update(dt);
		this.draw(now);
	};

	update(dt) {
		tick_cooldowns(dt);
		// old frame_update stuff
		if (terminal_triggered !== null) {            
			countdown = null;                         
			terminal_triggered.left -= dt;
			if (terminal_triggered.left <= 0) close_terminal();
		}
		else if (this.winner !== null) {}
		else if (countdown !== null) {
			countdown -= dt;
			if (countdown <= 0) countdown = null;
		}
		else this.simulate(dt);
	}

	simulate(dt) {
		tick_effects(dt);
		const steps = Math.max(1, Math.ceil(dt / MAX_SUBSTEP));
		const h = dt / steps;
		for (let i = 0; i < steps; i++) {
			this.step(h);
			update_trail(h);
			if (countdown !== null || this.winner !== null) break;  
		}
		update_decoys(dt);
	}

	step(h) {// c
		this.move_players(h);

		const ball = this.ball;
		ball.x += ball.velocity_x * h;
		ball.y += ball.velocity_y * h;

		if (ball.y < 0) {
			ball.y = 0;
			ball.velocity_y = Math.abs(ball.velocity_y);
		} else if (ball.y + ball.height > BOARD_H) {
			ball.y = BOARD_H - ball.height;
			ball.velocity_y = -Math.abs(ball.velocity_y);
		}

		const left = this.on_side("left"), right = this.on_side("right");
		if (ball.velocity_x < 0 && overlaps(ball, left)) {
			ball.x = left.x + left.width;
			this.hit(1);
		} else if (ball.velocity_x > 0 && overlaps(ball, right)) {
			ball.x = right.x - ball.width;
			this.hit(-1);
		}

		this.check_score();
	}

	hit(direction) {
		launch_ball(this.ball, direction);
		set_rally(rally + 1);
		play_beep();
	}

	move_players(dt) { // checks here whether there is a player or an ai
		for (const p of this.players) {
			const dir  = p.controller.dir(this, p);                    
			const flip = has("invert", p.id) ? -1 : 1;
			const base = effect_value("speed", effect_value("enemy_speed", PADDLE_SPEED, p.id), p.id);
			const speed = base * (p.controller.speed_factor ?? 1);     
			p.velocity = dir * flip * speed;
			p.y = clamp(p.y + p.velocity * dt, 0, BOARD_H - p.height);
		}
	}

	check_score() {
		const left = this.on_side("left"), right = this.on_side("right");
		let scorer = null;
		if (this.ball.x < 0) scorer = right;                            
		else if (this.ball.x + this.ball.width > BOARD_W) scorer = left;
		if (scorer === null) return;

		scorer.score++;
		set_rally(0);
		this.reset_point();
		if (scorer.score >= SCORE_TO_WIN) this.winner = scorer.id;
		else start_basic_countdown();
	}

	draw(now) {
		this.ctx.drawImage(this.layer, 0, 0);

		this.draw_scene();
		if (terminal_triggered !== null) start_terminal_overlay();
		else if (this.winner !== null)   this.draw_winner();
		else if (countdown !== null)     draw_countdown();

		if (SHOW_FPS) this.draw_fps(now);
	}

	draw_scene() {
		const ctx = this.ctx;
		for (const p of this.players) draw_paddle(ctx, p);
		this.draw_scores();
		draw_rally();
		draw_trail();
		draw_ball(this.ball, ctx, "white");
		draw_decoys();
		draw_effects_hud();
	}

	draw_scores() {
		const ctx = this.ctx;
		ctx.save();
		ctx.textAlign = "center";
		for (const p of this.players) {
			const x = p.side === "left" ? BOARD_W / 4 : BOARD_W * 3 / 4;

			ctx.font = "45px Terminus";
			ctx.fillStyle = "grey";
			ctx.fillText(p.score, x, BOARD_H / 4);

			ctx.font = "20px Terminus";
			ctx.fillStyle = p.id === 1 ? "#43f3d0" : "#ff4f8b";
			ctx.fillText(this.label(p), x, BOARD_H / 4 + 28);
		}
		ctx.restore();
	}

	draw_winner() {
		const ctx = this.ctx;
		ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
		ctx.fillRect(0, 0, BOARD_W, BOARD_H);

		ctx.save();
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillStyle = "white";
		ctx.font = "60px TerminusBold";
		ctx.fillText(this.winner_text(), BOARD_W / 2, BOARD_H / 2 - 30);

		ctx.font = "30px Terminus";
		ctx.fillStyle = "grey";
		ctx.fillText(t("play_again"), BOARD_W / 2, BOARD_H / 2 + 40);
		ctx.restore();
	}

	draw_fps(now) {
		const f = this.fps;
		if (!f.since) f.since = now;
		f.count++;
		if (now - f.since >= 500) {
			f.text = Math.round(f.count * 1000 / (now - f.since)) + " fps";
			f.count = 0;
			f.since = now;
		}
		this.ctx.fillStyle = "grey";
		this.ctx.font = "16px Terminus";
		this.ctx.fillText(f.text, 10, BOARD_H - 10);
	}

	static build_layer() { // just once
		const layer = document.createElement("canvas");
		layer.width = BOARD_W;
		layer.height = BOARD_H;
		const c = layer.getContext("2d");
		c.fillStyle = "#05070b";
		c.fillRect(0, 0, BOARD_W, BOARD_H);
		c.fillStyle = "grey";
		for (let y = 0; y < BOARD_H; y += 25) c.fillRect(BOARD_W / 2 + 5, y, 5, 15);
		return layer;
	}
}
