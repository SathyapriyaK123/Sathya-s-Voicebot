import { useState } from "react";
import "./App.css"; // we'll create this

function App() {
  const [listening, setListening] = useState(false);
  const [response, setResponse] = useState("");
  const [talking, setTalking] = useState(false);

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Browser not supported");
      return;
    }

    const recog = new SpeechRecognition();
    window.recogInstance = recog;

    recog.lang = "en-US";
    recog.interimResults = true;

    let silenceTimer = null;

    recog.onstart = () => {
      setListening(true);
    };

    recog.onresult = (e) => {
      const text = e.results[0][0].transcript;
      clearTimeout(silenceTimer);

      silenceTimer = setTimeout(() => {
        recog.stop();
        sendToBackend(text);
      }, 5000); // 2 sec silence
    };

    recog.onend = () => setListening(false);
    recog.start();
  };

  const sendToBackend = async (text) => {
    const res = await fetch("http://localhost:5000/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    const data = await res.json();
    setResponse(data.reply);
    speak(data.reply);
  };

  const speak = (text) => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1;

    setTalking(true);

    utter.onend = () => {
      setTalking(false);
    };

    speechSynthesis.speak(utter);
  };

  const stopAll = () => {
    window.speechSynthesis.cancel();
    if (window.recogInstance) window.recogInstance.abort();
    setListening(false);
    setTalking(false);
  };

  return (
    <div className="app-container">
      <div className="glass-card">

        {/* Avatar */}
        <div className={`avatar-container ${talking ? "talking" : ""}`}>
          <img src="/assets/she.jpg" alt="Me" className="avatar" />
        </div>

        {/* Bot response */}
        <p className={`response-text ${response ? "show" : ""}`}>
          {response}
        </p>

        {/* Buttons */}
        <div className="fixed-buttons">
  <div className="button-group">
  <button
    onClick={startListening}
    className={`mic-button ${listening ? "listening-pulse" : ""}`}
  >
    {listening ? "🎤 Listening..." : "🎤 Start Talking"}
  </button>

  <button onClick={stopAll} className="stop-button">
    ✖ Stop
  </button>
</div>
      </div>
    </div>
    /</div>

  );
}

export default App;
