// This f(x)n only exists because it was loaded when browser requested socket script and switchboard intercepted
// and sent special client side library
// The line locates the current web adress(the one the server is on) and opens a persistent websocket connection
// to that same address. This is essentially the phone call that our server is waiting to pick up.
// Returns an object we will use to communicate with the server!
const socket = io();

// Get elements for the join screen
const joinScreen = document.getElementById("join-screen");
const usernameInput = document.getElementById("username-input");
const joinButton = document.getElementById("join-button");

// Get elements for the chat screen
const chatScreen = document.getElementById("chat-screen");
const messageInput = document.getElementById("message-box");
const sendButton = document.getElementById("send-button");

let username = "";

// On join-button click
joinButton.addEventListener("click", () => {
  username = usernameInput.value;

  if (username.trim() !== "") {
    joinScreen.style.display = "none";
    chatScreen.style.display = "flex";
  } else {
    alert("Username cant be empty!");
  }
});

// On send-button click
sendButton.addEventListener("click", () => {
  const messageText = messageInput.value;

  if (messageText.trim() !== "") {
    socket.emit("user-message", {
      message: messageText,
      handle: username,
    });

    messageInput.value = "";
  }
});

const chatFeed = document.getElementById("message-feed");

socket.on("user-message", (data) => {
  const newMessage = document.createElement("p");
  newMessage.textContent = `${data.handle}: ${data.message}`;
  chatFeed.appendChild(newMessage);
});
