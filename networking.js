class PeerNetwork {
	constructor(roomId, onData = () => {}, onStatus = () => {}) {
		this.roomId = roomId;
		this.onData = onData;
		this.onStatus = onStatus;
		this.peer = null;
		this.connection = null;
		this.isHost = false;
	}

	start() {
		if (this.peer) return;
		const candidate = new Peer(this.roomId, { debug: 3}); // claiming the host
		this.peer = candidate;
		let host_connection_opened = false;

		candidate.on("open", () => {
			host_connection_opened = true;
			this.isHost = true;
			this.onStatus("Server has started. Waiting for another player.");
		});

		candidate.on("connection", (connection) => {
			this.attach(connection);
		});

		candidate.on("error", (error) => {
			console.log("[room candidate]", error.type, error.message);
			console.error("Room-ID peer error:", error.type, error.message);
			if (!host_connection_opened && (error.type == "unavailable-id" || error.type === "network")) {
				candidate.destroy(); // in th case should connect to the owner
				this.join();
				return;
			}
			this.onStatus(`Room peer error: ${error.type}`);
		});
	}

	join() {
		const peer_joiner = new Peer(undefined, {debug: 3 });
		this.peer = peer_joiner;
		this.isHost = false;

		peer_joiner.on("open", (id) => {
			console.log("Connected to signaling. ID is:", id);
			const conn = peer_joiner.connect(this.roomId, {
				serialization: "json",
			});
			this.attach(conn);
		});
		peer_joiner.on("disconnected", () => {
			console.warn("Peer lost its signaling connection.");
		});
		peer_joiner.on("error", (err) => {
			console.error("Peer error:", err.type, err.message);
			this.onStatus(`Peer error: ${err.type}`);
			peer.destroy();
			this.peer = null;
		});
	}

	attach(connection) {
		if (this.connection) {
			connection.close();
			return;
		}

		this.connection = connection;

		connection.on("open", () => this.onStatus("Player connected"));
		connection.on("data", (data) => this.onData(data));
		connection.on("error", (err) => {
			console.error("Connection error:", err);
			this.onStatus("Connection failure.");
		});
		connection.on("close", () => {
			this.connection = null;
			this.onStatus("Player disconnected");
		});
	}
	// improve this aspect
	send(data) {
		if (this.connection?.open) {
			this.connection.send(data);
		}
	}

	close() {
		this.connection?.close();
		this.peer?.destroy();
	}
}
