// should:
// - start listening to key presses 
// - construct players array
// - do all those calculations of sides
// - movement

// do own frame_update for both classes and depending on what was created loop
// local.js
"use strict";
// creates just two players and thats it
// in our case it would be kinda better
class LocalGame extends Game {
	static id = "locally";

	create_players() {
		return [
			make_player(1, "left",  keyboard(["w", "W"], ["s", "S"]),          "KeyE"),
			make_player(2, "right", keyboard(["ArrowUp"], ["ArrowDown"]),      "Numpad1"),
		];
	}
}
