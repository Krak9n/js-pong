const commands = {
	help: {
		run(p) {
			const name = Object.keys(commands);
			name.forEach(n => {
				print(p, n.padEnd(8) + t("cmd_" + n));
			});
		}
	},
	speed: {
		run(p, args, power = 1) {
			const value = parse_args(args);
			if (!value) { // just use a hashmap for lang values idk
				print(p, t("usage_speed"));
				return;
			}
			const speed = clamp(value, 100, 1600);
			console.log("speed:", speed);
			add_effect("speed", p, 6 * power, speed);
			print(p, t("speed_set", { n: Math.round(speed) })); // should be changed to italian? 
		}
	},
	split: {
		run(p, args, power = 1) {
			const amount_of_decoys = parse_args(args);
			spawn_decoys(amount_of_decoys * power);
			add_effect("split", 0, 6 * power);
			print(p, t("split_set", { n: amount_of_decoys }));
		}
	},
	ball: {
		run(p, args, power = 1) {
			const value = parse_args(args);
			if (!value) {
				print(p, t("usage_ball"));
				return;
			}
			
			const speed = clamp(value, 100, 1600);
			set_ball_speed(speed);
			add_effect("ball", 0, 6 * power, speed);
			print(p, t("ball_set", { n: Math.round(speed)}));
		}
	}, 
	enemy_speed: {
		run (p, args, power = 1) {
			value = parse_args(args);
			if (!value) {
				print(p, t("usage_enemy_speed"));
				return;
			}
			target = p === 1 ? 2 : 1; 
			console.log(p, target);
			add_effect("enemy_speed", target, 6 * power, value);
			print(p, t("enemy_speed_set", { n: Math.round(value) }));
		}
	},
	reverse_ball: {
		run(p, args) {
			//console.log(args);
			if (parse_args(args)) {
				ball.velocity_x *= -1;
				ball.velocity_y *= -1;
			}
			else print(p, t("nothing"));
			print(p, t("reverse_done"));
		}
	},
	swap: {
		run(p) {
			const [a, b] = players;
			[a.side, b.side] = [b.side, a.side];
			[a.x, b.x] = [b.x, a.x];
			what_is_the_terminal_side();
			console.log(players.map(p => p.id + ":" + p.side));
			print(p, t("swap_done"));
		}
	},
	sudo: {
		run(p, args) {
			if (!args.length) return print(p, t("sudo_what"));
			if (!commands[args[0]]) return print(p, t("sudo_not_found", { n: args[0] }));

			if (Math.random() < 0.3) {
				print(p, t("sudo_permission_denied"));
				if (terminal_triggered) terminal_triggered.left = Math.max(0, terminal_triggered.left - 5);
				return;
			}
			print(p, "[sudo] ok");
			run_command(p, args.join(" "), 2);
		}
	}
};
const effects = [];
const decoys = [];

function parse_args(args) {
	const raw = args.find(a => a != "=");
	if (raw === ("true" || "false")) return raw;
	const value = parseFloat(raw);
	return Number.isNaN(value) ? null : value;
}

function print(player, text) {
	console.log(player);
	const out = terminal_el(player).querySelector(".term-output");
	const line = document.createElement("div");
	line.textContent = text;
	out.appendChild(line);
	while (out.children.length > 200) out.removeChild(out.firstChild);
	out.scrollTop = out.scrollHeight;
}

function add_effect(type, target, seconds, value) {
	const existing = effects.find(e => e.type === type && e.target === target);
	if (existing) {
		existing.left = Math.max(existing.left, seconds);
		if (value !== undefined) existing.value = value;
	}
	else effects.push({ type, target, left: seconds, value });
}

function effect_value(type, fallback, target) {
	const e = effects.find(e => e.type === type && (target === undefined || e.target === target));
	return e && e.value !== undefined ? e.value : fallback;
}

function set_ball_speed(speed) {
	// mda
	const current = Math.hypot(ball.velocity_x, ball.velocity_y) || 1;
	const k = speed / current;
	ball.velocity_x *= k;
	ball.velocity_y *= k;
}

function spawn_decoys(n) {
	for (let i = 0; i < n; ++i) {
		const speed = 250 + Math.random() * 250;
		const angle = Math.random() * Math.PI * 2;
		decoys.push({
			x: ball.x, y: ball.y, width: ball_w, height: ball_h,
			velocity_x: Math.cos(angle) * speed,
			velocity_y: Math.sin(angle) * speed,
		});
	}
}

function has(type, target) {
	return effects.some(e => e.type === type && (target === undefined || e.target === target));
}
 
function tick_effects(dt) {
	for (let i = effects.length - 1; i >= 0; i--) {
		effects[i].left -= dt;
		if (effects[i].left <= 0) effects.splice(i, 1);
	}
	if (!has("split")) decoys.length = 0;      // fakes vanish when the effect ends
}
 
function clear_effects() {
	effects.length = 0;
	decoys.length = 0;
}

function draw_decoys() {
	// or grey not sure
	for (const d of decoys) draw_ball(d, context, "white");
}
function draw_effects_hud() {
	context.save();
	context.font = "20px Terminus";
	context.textAlign = "center";
	context.fillStyle = "#ff4f8b";
	effects.forEach((e, i) => {
		context.fillText(
			e.type.toUpperCase() + " " + Math.ceil(e.left) + "s",
			board_w / 2, board_h - 20 - i * 24
		);
	});
	context.restore();
}

function update_decoys(dt) {
	for (const d of decoys) {
		d.x += d.velocity_x * dt;
		d.y += d.velocity_y * dt;
		if (d.y < 0 || d.y + d.height > board_h) d.velocity_y *= -1;
		if (d.x < 0 || d.x + d.width  > board_w) d.velocity_x *= -1;
		d.x = clamp(d.x, 0, board_w - d.width);
		d.y = clamp(d.y, 0, board_h - d.height);
	}
}

function run_command(player, line, power = 1) {
	const [raw, ...args] = line.trim().toLowerCase().replace(/=/g, " ").split(/\s+/);
	if (!raw) return;
	// maybe have some args idk

	let name = raw;
	if (!commands[name]) return print(player, name + ": command not found");
	commands[name].run(player, args, power);
}
