const prev = document.querySelector(".prev"),
	  play = document.querySelector(".play"),
	  next = document.querySelector(".next"),
	  title = document.querySelector(".song-name"),
	  volume = document.querySelector("#volume"),
	  current_time = document.querySelector(".current-time"),
	  duration_time = document.querySelector(".duration-time"),
	  range = document.querySelector(".duration-slider");

let tracks = [
	{
		name: "8 BIT Dungeon",
		path: "public/playlist/8_bit_dungeon.mp3",
	},
	{
		name: "One.. Two... Exterminate!",
		path: "public/playlist/One_Two_Exterminate.mp3",
	},
	{
		name: "The Return of 8 bit",
		path: "public/playlist/the_return_of_8_bit.mp3",
	},
	{
		name: "Lalala",
		path: "public/playlist/lalala.mp3",
	},
	{
		name: "DOOM Eternal OST - The Only Thing They Fear Is You",
		path: "public/playlist/DOOM_Eternal_OST-The_Only_Thing_They_Fear_Is_You.mp3",
	},
	{
		name: "DOOM Eternal - Main Menu Theme",
		path: "public/playlist/Doom_Eternal-Main_Menu.mp3",
	}
]

let timer, index_track = 0;
let track = document.createElement("audio");
let is_playing = false;
play.addEventListener("click", music);
next.addEventListener("click", next_song)
prev.addEventListener("click", previous_song);
volume.addEventListener("change", change_volume);
range.addEventListener("change", change_slider);
track.addEventListener("timeupdate", update_song_time);

function load_track(index) {
	clearInterval(timer); reset_slider();
	track.src = tracks[index].path;
	title.innerHTML = tracks[index].name;
	track.load();

	timer = setInterval(update_slider, 1000);
}
load_track(index_track);

function initial_music_call() {
	play.innerHTML = '<i class="fas fa-pause"></i>';
	play_track();
}

function music() {
	if (!is_playing) play_track();
	else pause_track();
}

function update_song_time() {
	let current_min = Math.floor(track.currentTime / 60);
	let current_sec = Math.floor(track.currentTime - current_min * 60);
	let dur_min = Math.floor(track.duration / 60);
	let dur_sec = Math.floor(track.duration - dur_min * 60);

	if (dur_sec < 10) dur_sec = "0" + dur_sec;
	if (dur_min < 10) dur_min = "0" + dur_min;
	if (current_min < 10) current_min = "0" + current_min;
	if (current_sec < 10) current_sec = "0" + current_sec;
	current_time.innerHTML = current_min + ":" + current_sec;
	duration_time.innerHTML = dur_min + ":" + dur_sec;
}

function reset_slider() {
	range.value = 0;
}

function reset_music_track_and_start_again() {
	reset_slider(); index_track = 0;
	is_playing = false; load_track(index_track);
	initial_music_call();
}

function change_slider() {
	let slider_pos = track.duration * (range.value / 100);
	track.currentTime = slider_pos;
}

function update_slider() {
	let pos = 0;
	pos = track.currentTime * (100 / track.duration);
	range.value = pos;
	if (track.ended) {
		play.innerHTML = '<i class="fas fa-play"></i>';
		if (index_track < tracks.length - 1) {
			load_track(++index_track);
			play_track();
		}
		else if (index_track === tracks.length - 1) {
			index_track = 0;
			load_track(index_track); play_track();
		}
	}
}

function play_track() {
	track.play();
	is_playing = true;
	play.innerHTML = '<i class="fas fa-pause"></i>';
}
function pause_track() {
	track.pause();
	is_playing = false;
	play.innerHTML = '<i class="fas fa-play"></i>';
}

function next_song() {
	if (index_track < tracks.length - 1) {
		load_track(++index_track);
		play_track();
	}
	else {
		load_track(index_track = 0);
		play_track();
	}
}
function previous_song() {
	if (index_track > 0) {
		load_track(--index_track);
		play_track();
	}
	else {
		load_track({index: index_track = tracks.length - 1});
		play_track();
	}
}

function change_volume() {
	track.volume = volume.value / 100;
}
