const FOCUS = 3;
const SECONDS_BETWEEN_TRAIL = 0.02;
const SECONDS_PULSE_TIME = 0.3;

let rally = 0, rally_pulse = 0, trail_timer = 0;
const trail = [];

const rally_color = () => rally >= 9 ? "#f4f4f0" : rally >= 6 ? "#ff4f8b" : "#43f3d0";
// doesnt work for now
const trail_color = () => rally >= 9 ? "#a31800" : rally >= 6 ? "#c4290e" : "#43f3d0";
const trail_life = () => Math.min(0.7, 0.3 + rally * 0.03);

function set_rally(n) {
	rally = n;
	rally_pulse = n >= FOCUS ? SECONDS_PULSE_TIME : 0;
	document.body.classList.toggle("focus", n >= FOCUS);
	if (n < FOCUS) trail.length = 0;
}

function update_trail(dt) {
	rally_pulse = Math.max(0, rally_pulse - dt);
	for (let i = trail.length - 1; i >= 0; i--) {
		trail[i].age += dt;
		if (trail[i].age > trail_life()) trail.splice(i, 1);
	}

	if (rally < FOCUS) return;
	trail_timer += dt;
	if (trail_timer >= SECONDS_BETWEEN_TRAIL) {
		trail_timer = 0;
		trail.push({ x: ball.x, y: ball.y, age: 0 });
	}
}

function draw_trail() {
	context.save();
	context.fillStyle = trail_color();
	for (const d of trail) {
		const k = 1 - d.age / trail_life(d);
		const size = Math.max(2, Math.round(ball_w * (0.4 + 0.6 * k)));
		const off = Math.round((ball_w - size) / 2);
		context.globalAlpha = 0.65 * k;
		context.fillRect(Math.round(d.x) + off, Math.round(d.y) + off, size, size);
	}
	context.restore();
}

function draw_rally() {
	if (rally < FOCUS) return;
	const k = rally_pulse / SECONDS_PULSE_TIME;
	context.save();
	context.textAlign = "center";
	context.textBaseline = "middle";
	context.fillStyle = rally_color();
	context.font = Math.round(64 + k * 36) + "px TerminusBold";
	// fix later canva over another canva problem
	context.fillText(rally + "x", board_w / 2 + 10, 110); 
	context.restore();
}
