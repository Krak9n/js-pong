// should:
// - start listening to key presses 
// - construct players array
// - do all those calculations of sides
// - movement

// do own frame_update for both classes and depending on what was created loop
class Local {
	constructor() {
		
	}
	frame_update(now) {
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
		else if (winner !== null) 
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
		this.draw_frame(now);
	}
	draw_frame(now) {
		clear_board();
		draw_context();
		if (terminal_triggered !== null)  start_terminal_overlay(); 
		else if (winner !== null)         print_the_winner();
		else if (countdown !== null)      draw_countdown();
		draw_fps(now);
	}
}
