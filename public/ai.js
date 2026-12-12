// basic goal would be to give controls just to one player
// and make the other one to behave according to ball's movement 
// we initialize both players as in the normal mode, but here we change just the movement and control listens
// ai.js
"use strict";
// ai's logic
// ai controller is basically another paddle that just moves closer to the player
const AI_SPEED_FACTOR = 0.85;   
const AI_DEAD_ZONE = 12;        
function ai_controller() {
	return {
		is_ai: true,
		keys: [],// doesnt listen to any keys                           
		speed_factor: AI_SPEED_FACTOR,      // read by Game.move_players
		dir(g, p) { // basic direction thingy
			const target = g.ball.y + g.ball.height / 2; 
			const center = p.y + p.height / 2;
			if (target > center + AI_DEAD_ZONE) return 1;
			if (target < center - AI_DEAD_ZONE) return -1;
			return 0;
		},
	};
}

class AiGame extends Game {
	static id = "ai-mode";
	create_players() {
		return [
			make_player(1, "left", keyboard(["w", "W"], ["s", "S"]), "KeyE"),
			make_player(2, "right", ai_controller()), // 
		];
	}
	label(p) {
		return p.controller.is_ai ? t("ai") : t("you");
	}

	winner_text() {
		const winner = this.player_by_id(this.winner);
		return t(winner.controller.is_ai ? "winner_ai" : "winner_you");
	}
}
