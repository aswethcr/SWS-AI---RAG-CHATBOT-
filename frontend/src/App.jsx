import { useState } from "react";
import axios from "axios";

function App() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!question.trim()) return;

    const userMessage = {
      role: "user",
      text: question,
    };

    setMessages((prev) => [...prev, userMessage]);

    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/chat",
        {
          question,
        }
      );

      const aiMessage = {
        role: "assistant",
        text: response.data.answer,
        sources: response.data.sources,
      };

      setMessages((prev) => [...prev, aiMessage]);

    } catch (error) {
      console.error(error);
    }

    setQuestion("");
    setLoading(false);
  };

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "auto",
        padding: "40px",
        fontFamily: "Arial",
      }}
    >
      <h1>SWS AI RAG Chatbot</h1>

      <div style={{ marginTop: "30px" }}>
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              padding: "15px",
              marginBottom: "20px",
              borderRadius: "10px",
              background:
                msg.role === "user"
                  ? "#dbeafe"
                  : "#ede9fe",
            }}
          >
            <b>{msg.role === "user" ? "You" : "AI Assistant"}</b>

            <p>{msg.text}</p>

            {msg.sources && (
              <div>
                <b>Sources:</b>

                <ul>
                  {msg.sources.map((src, i) => (
                    <li key={i}>{src}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          gap: "10px",
        }}
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a company policy question..."
          style={{
            flex: 1,
            padding: "14px",
            borderRadius: "8px",
            border: "1px solid gray",
          }}
        />

        <button
          onClick={sendMessage}
          style={{
            padding: "14px 20px",
            borderRadius: "8px",
            border: "none",
            background: "#7c3aed",
            color: "white",
            cursor: "pointer",
          }}
        >
          Send
        </button>
      </div>

      {loading && (
        <p style={{ marginTop: "20px" }}>
          Thinking...
        </p>
      )}
    </div>
  );
}

export default App;