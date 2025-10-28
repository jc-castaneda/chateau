// C O N S T A N T S   &   S T A T E S -----------------------------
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

// Setup Toxicity model paramaters
let toxicityModel;
const threshold = 0.7;

// Then Promise while model loads
toxicity.load(threshold).then((model) => {
  toxicityModel = model;
  console.log("Model loaded successfully!");
});

// E V E N T   L I S T E N E R S -----------------------------------

// On join-button click
joinButton.addEventListener("click", getUsername);

// On send-button click -> Send Message
sendButton.addEventListener("click", sendMessage);

const chatFeed = document.getElementById("message-feed");

socket.on("user-message", (data) => {
  const messageContainer = document.createElement("div");

  const handleSpan = document.createElement("span");
  handleSpan.textContent = `${data.handle}: `;
  handleSpan.classList.add("message-handle");

  const messageSpan = document.createElement("span");
  messageSpan.textContent = `${data.message}`;
  messageSpan.classList.add("message-body");

  messageContainer.appendChild(handleSpan);
  messageContainer.appendChild(messageSpan);

  chatFeed.appendChild(messageContainer);
});

// F (X) N   D E C L A R A T I O N S -------------------------------

// Sends Message
async function sendMessage() {
  const rawMessageText = messageInput.value;
  let filteredMessage = rawMessageText;

  // If message is empty
  if (rawMessageText.trim() === "") {
    return;
  }

  // First check if model is loaded
  if (toxicityModel) {
    const predictions = await toxicityModel.classify(rawMessageText);

    predictions.forEach((prediction) => {
      if (
        prediction.label === "sexual_explicit" &&
        prediction.results[0].match === true
      ) {
        // Had a for loop, but this is cleaner
        filteredMessage = "*".repeat(rawMessageText.length);
      }
    });
  }

  socket.emit("user-message", {
    message: filteredMessage,
    handle: username,
  });

  messageInput.value = "";
}

// Gets username from input field
function getUsername() {
  username = usernameInput.value;

  if (username.trim() !== "") {
    joinScreen.style.display = "none";
    chatScreen.style.display = "flex";
  }
}
