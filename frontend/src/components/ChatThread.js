import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import api from "../api/axios";

const ChatThread = () => {
  const { otherId } = useParams();
  const location = useLocation();
  const otherName = location.state?.otherName || "User";

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");

  const fetchThread = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      const res = await api.get(`/messages/thread/${otherId}`, {
        headers: { "x-auth-token": token },
      });
      setMessages(res.data);
    } catch (err) {
      console.error("Thread fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThread();
  }, [otherId]);

  const handleSend = async () => {
    if (!text.trim()) return;
    const token = localStorage.getItem("token");

    try {
      await api.post(
        "/messages",
        { toUserId: otherId, text },
        { headers: { "x-auth-token": token } }
      );
      setText("");
      fetchThread();
    } catch (err) {
      console.error("Send in thread error:", err);
    }
  };

  // Agar userId localStorage me nahi hai to isMe check safe rahe
  const storedId = localStorage.getItem("userId");
  const currentUserId = storedId ? Number(storedId) : null;

  return (
    <div className="dashboard-container animated-slide-down">
      <h3 style={{ marginBottom: 10 }}>Chat with {otherName}</h3>

      <div
        className="chat-messages"
        style={{
          maxHeight: 400,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        {loading && <p>Loading conversation...</p>}

        {!loading && messages.length === 0 && (
          <p>No messages yet. Start the conversation!</p>
        )}

        {!loading &&
          messages.map((m) => {
            const isMe =
              currentUserId !== null && m.from_user_id === currentUserId;
            return (
              <div
                key={m.id}
                className="mock-message"
                style={{
                  alignSelf: isMe ? "flex-end" : "flex-start",
                  background: isMe ? "#e0f7fa" : "#f3f2ff",
                  maxWidth: "75%",
                }}
              >
                {!isMe && (
                  <strong style={{ display: "block", marginBottom: 4 }}>
                    {m.from_name}
                  </strong>
                )}
                <p>{m.text}</p>
                <p
                  style={{
                    fontSize: "0.75em",
                    marginTop: 4,
                    textAlign: "right",
                  }}
                >
                  {new Date(m.created_at).toLocaleString()}
                </p>
              </div>
            );
          })}
      </div>

      <div className="chat-input-area" style={{ marginTop: 10 }}>
        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Type a message to ${otherName}…`}
        />
        <button className="send-button" onClick={handleSend}>
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatThread;
