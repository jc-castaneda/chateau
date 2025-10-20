// I M P O R T S ---------------------------------------------------
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

// S E R V E R   S E T   U P ---------------------------------------
const app = express();
const server = http.createServer(app);

// Attach SocketIO to HTTP server
const io = new Server(server);

// S O C K E T   L O G I C -----------------------------------------
io.on("connection", (socket) => {
  console.log("User connected!");

  socket.on("user-message", (data) => {
    // If user-message event, broadcast to all connected clients
    io.emit("user-message", data);
  });

  // Listen to see if client disconnected
  socket.on("disconnect", () => {
    console.log("User disconnected!");
  });
});

// Tell our express app to serve our static files from main project folder
app.use(express.static(__dirname));

// Start 0rver at local port
const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server is running! Server open at http://localhost:${PORT}`);
});
