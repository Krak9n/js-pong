// constans stuff
"use strict";
const BOARD_W = 900, BOARD_H = 700;
const PADDLE_W = 10, PADDLE_H = 50;
const BALL_SIZE = 10;

const PADDLE_SPEED = 360;        
const SCORE_TO_WIN = 10;
const MAX_FRAME_DT = 0.05;       
const MAX_SUBSTEP = 1 / 240;    
const SHOW_FPS = true;         

const board_w = BOARD_W, board_h = BOARD_H;
const ball_w = BALL_SIZE, ball_h = BALL_SIZE;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

let game = null;

const LEGACY = {
	players: "players",
	ball: "ball",
	winner: "winner",
	keys: "keys",
	context: "ctx",
	board: "canvas",
};
for (const [name, prop] of Object.entries(LEGACY)) { // getters&setters for compatability
	Object.defineProperty(window, name, {
		get: () => (game ? game[prop] : undefined),
		set: (value) => { if (game) game[prop] = value; },
		configurable: true,
	});
}
const FONT_DIR = "public/assets/fonts/terminus/";
const FONTS = [
	new FontFace("Terminus",           `url(${FONT_DIR}Terminus.ttf)`),
	new FontFace("TerminusItalic",     `url(${FONT_DIR}Terminus-Italic.ttf)`),
	new FontFace("TerminusBold",       `url(${FONT_DIR}Terminus-Bold.ttf)`),
	new FontFace("TerminusBoldItalic", `url(${FONT_DIR}Terminus-Bold-Italic.ttf)`),
];

let fonts_ready = null;
function load_fonts() {
	// loaded once, all four files in parallel nice
	fonts_ready ??= Promise.all(FONTS.map(f => f.load()))
		.then(loaded => loaded.forEach(f => document.fonts.add(f)));
	return fonts_ready;
}
// audio stuff
const ac = new (window.AudioContext || window.webkitAudioContext)();
let beep_buffer = null;
fetch("public/assets/03_Combat_Weapons/bow_release.wav")
	.then(r => r.arrayBuffer())
	.then(b => ac.decodeAudioData(b))
	.then(buf => { beep_buffer = buf; })
	.catch(err => console.warn("beep failed to load", err));

function resume_audio() {          
	if (ac.state === "suspended") ac.resume();
}

function play_beep() {
	if (!beep_buffer) return;
	const src = ac.createBufferSource();
	src.buffer = beep_buffer;
	src.connect(ac.destination);
	src.start();
}
