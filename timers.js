let countdown = null;
const COUNTDOWN_SECONDS = 3;

function start_basic_countdown(seconds = COUNTDOWN_SECONDS) {
	countdown = seconds;
}

function draw_countdown() {
	context.fillStyle = "rgba(0, 0, 0, 0.65)";
	context.fillRect(0, 0, board_w, board_h);

	const n = Math.ceil(countdown); 
	const frac = countdown - Math.floor(countdown); 

	const size = 120 + frac * 60;
	context.save();
	context.globalAlpha = 0.4 + frac * 0.6;  // fades slightly each tick
	context.font = `bold ${size}px TerminusBold`;
	context.fillStyle = "white";
	context.textAlign = "center";
	context.textBaseline = "middle";
	context.fillText(String(n), board_w / 2 + 10, board_h / 2);
	context.restore();
}
