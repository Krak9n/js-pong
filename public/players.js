// players stuff
"use strict";
// control the input stuff
const side_x = (side) => (side === "left" ? 0 : BOARD_W - PADDLE_W);
function make_player(id, side, controller, terminal_key = null) {
	return {
		id,                        
		side,                      
		default_side: side,        
		controller,
		terminal_key,              
		score: 0,
		velocity: 0,
		x: side_x(side),
		y: (BOARD_H - PADDLE_H) / 2,
		width: PADDLE_W,
		height: PADDLE_H,
	};
}

function keyboard(up, down) { // e.keys listener
	return {
		keys: [...up, ...down],    
		dir: (g) => (down.some(k => g.keys[k]) ? 1 : 0) - (up.some(k => g.keys[k]) ? 1 : 0),
	};
}
