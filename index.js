// F I R E B A S E   S E T U P ---------------------------------------------------
const admin = require("firebase-admin");
const serviceAccount = require('./SAK.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();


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
io.on("connection", async (socket) => {
  console.log("User connected!");

  try {

    const query = db.collection("messages")
      .orderBy("timestamp", "desc")
      .limit(10);

    const snapshot = await query.get();

    const history = snapshot.docs.reverse();

    // For every message loop and emmit
    history.forEach(doc => {
      socket.emit("user-message", doc.data());
    });

  } catch (error) {
    console.error("Error getting message: ", error);
  }

  socket.on("user-message", (data) => {
    // If user-message event, broadcast to all connected clients
    io.emit("user-message", data);

    const messageToSave = {
      handle: data.handle,
      message: data.message,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),

    };

    db.collection("messages")
      .add(messageToSave)
      .then((docRef) => {
        console.log("Message saved successfully with ID: ", docRef.id);
      })
      .catch((error) => {
        console.error("Error adding document: ", error);
      })
  });

  // Listen to see if client disconnected
  socket.on("disconnect", () => {
    console.log("User disconnected!");
  });
});


// S E R V E R   I N I T -------------------------------------------

// Tell our express app to serve our static files from main project folder
app.use(express.static(__dirname));

// Start 0rver at local port
const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server is running! Server open at http://localhost:${PORT}`);
});
