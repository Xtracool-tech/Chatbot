console.log("✅ script.js loaded");

let questions = [
  "Over the last 2 weeks, how often have you felt little interest or pleasure in doing things?",
  "How often have you been feeling nervous, anxious or on edge?",
  "How often have you felt difficulties were piling up so high you could not overcome them?",
  "I couldn’t seem to experience any positive feeling at all.",
  "I just couldn’t seem to get going.",
  "I felt that I had nothing to look forward to.",
  "I felt down-hearted and blue.",
  "I was unable to become enthusiastic about anything.",
  "I felt I wasn’t worth much as a person.",
  "I felt that life was meaningless.",
  "I was aware of dryness of my mouth.",
  "I experienced breathing difficulty.",
  "I experienced trembling.",
  "I was worried about situations in which I might panic and make a fool of myself.",
  "I felt I was close to panic.",
  "I was aware of the action of my heart without physical exertion.",
  "I felt scared without any good reason.",
  "I found it hard to wind down.",
  "I found myself getting agitated.",
  "I found it difficult to relax.",
  "I was intolerant of anything that kept me from getting on with what I was doing."
 
];



let currentQuestion = 0;
let limitedQuestions = questions.slice(0, 21);

let answers = [];

// Mapping quick reply options to scores
const scoreMap = {
  "Not at all": 0,
  "Several days": 1,
  "More than half the days": 2,
  "Nearly every day": 3,
  "Every day": 4
};

function showMessage(message, sender = "bot") {
  const chatLog = document.getElementById("chat-log");
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${sender}`;
  bubble.innerText = message;
  chatLog.appendChild(bubble);
  chatLog.scrollTop = chatLog.scrollHeight;
}




function interpretInput(text) {
  const lower = text.toLowerCase();

  if (lower.includes("not at all") || lower.includes("never")) return 0;
  if (lower.includes("Sometimes") || lower.includes("sometimes")) return 1;
  if (lower.includes("Very frequently") || lower.includes("often")) return 2;
  if (lower.includes("nearly every day") || lower.includes("most time")) return 3;
  if (lower.includes("everytime") || lower.includes("every day")) return 4;

  // Try to catch vague patterns
  if (lower.includes("rarely")) return 0;
  if (lower.includes("occasionally")) return 1;
  if (lower.includes("maybe")) return 2;
  if (lower.includes("frequently")) return 3;
  if (lower.includes("constantly")) return 4;

  return null; // Unknown input
}




function sendMessage() {
  const input = document.getElementById("user-input");
  const message = input.value.trim();
  if (!message) return;

  showMessage(message, "user");

  const interpretedScore = interpretInput(message);
  if (interpretedScore === null) {
    showMessage("❗ Sorry, please describe how often it happens. For example: 'Not at all', 'Nearly every day', 'I often feel it', etc.");
    input.value = "";
    return;
  }

  answers.push(interpretedScore);
  input.value = "";
  nextQuestion();
}


function quickReply(text) {
  showMessage(text, "user");

  // 🧠 Map the response to its numeric score
  const score = scoreMap[text];
  answers.push(score); // <- Send number, not text

  document.getElementById("quick-buttons").innerHTML = "";
  nextQuestion();
}

function nextQuestion() {
  if (currentQuestion < limitedQuestions.length) {
    setTimeout(() => {
      showMessage(limitedQuestions[currentQuestion]);
      showQuickReplies([
        "Not at all",
        "Sometimes",
        "Very frequently",
        "Nearly every day",
        "Every day"
      ]);
      currentQuestion++;
    }, 600);
  } else {
    showMessage("✅ All done with the 21 questions.");
    showMessage("🧠 Now please describe how you've been feeling in your own words.");

    // Re-enable input field and show a Submit button
    const input = document.getElementById("user-input");
    input.disabled = false;
    input.placeholder = "Type how you've been feeling...";

    const quickButtons = document.getElementById("quick-buttons");
    quickButtons.innerHTML = ""; // clear old buttons

    // Add Submit button
    const btn = document.createElement("button");
    btn.style.backgroundColor = "#4facfe"
    btn.innerText = "Submit Emotion";
    btn.onclick = submitFreeText;
    quickButtons.appendChild(btn);
  }
}


function showQuickReplies(options) {
  const container = document.getElementById("quick-buttons");
  container.innerHTML = "";
  options.forEach(option => {
    const btn = document.createElement("button");
    btn.innerText = option;
    btn.onclick = () => quickReply(option);
    container.appendChild(btn);
  });
}



const emotionEmojiMap = {
  "joy": "😊",
  "sadness": "🥲",
  "anger": "😠",
  "fear": "😨",
  "love": "❤️",
  "surprise": "😲"
};

function getEmotionEmoji(emotion) {
  const emojiMap = {
    "joy": "😊",
    "anger": "😠",
    "sadness": "😢",
    "fear": "😨",
    "disgust": "🤢",
    "surprise": "😲",
    "neutral": "😐"
  };
  return emojiMap[emotion.toLowerCase()] || "🧠";
}


function submitFreeText() {
  const input = document.getElementById("user-input");
  const text = input.value.trim();

  console.log("Free text submitted:", text); // ✅ Add this

  if (!text) {
    showMessage("❗ Please describe how you're feeling before we proceed.");
    return;
  }

  showMessage(text, "user");
  input.value = "";
  input.disabled = true;

  showMessage("✅ Thank you! Analyzing your complete response...");
  sendToBackend(text);
}






function sendToBackend(freeText = "") {
  fetch("http://127.0.0.1:5000/predict", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      answers: answers,
      free_text: freeText  // ✅ this must match your backend's variable
    })
  })
  .then(res => res.json())
  .then(data => {
    showMessage(`🧠 Mental Health Analysis:
Your Depression Level: ${data.depression}
Your Anxiety Level: ${data.anxiety}
Your Stress Level: ${data.stress}
Detected Emotion: ${getEmotionEmoji(data.emotion)} (${data.emotion})`);
  })
  .catch(() => {
    showMessage("⚠️ Sorry, something went wrong connecting to the server.");
  });
}

 // when user types a full sentence



// Enter key support
document.getElementById("user-input").addEventListener("keypress", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    sendMessage();
  }
});



// Start the chat
window.onload = () => {
  showMessage("👋 Welcome to Mental Health ChatBot🤖! Let's assess your mental well-being. Please respond to 21 quick questions.");
  showMessage(questions[0]);
  showQuickReplies([
    "Not at all",
    "Sometimes",
    "Very frequently",
    "Nearly every day",
    "Every day"
  ]);
  currentQuestion++;
};
