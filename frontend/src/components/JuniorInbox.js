import React, { useEffect, useState } from "react";
import api from "../api/axios";

const JuniorInbox = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchInbox = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      const res = await api.get("/messages/inbox", {
        headers: { "x-auth-token": token },
      });
      setMessages(res.data);
    } catch (err) {
      console.error("Junior inbox error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInbox();
  }, []);

  return (
    <div className="dashboard-container animated-slide-down">
      <h3 style={{ marginBottom: 20 }}>My Messages</h3>

      <div className="chat-messages">
        {loading && <p>Loading messages...</p>}

        {!loading && messages.length === 0 && (
          <p>No messages yet. Seniors&apos; replies will appear here.</p>
        )}

        {!loading &&
          messages.map((msg) => (
            <div key={msg.id} className="mock-message">
              <strong>{msg.from_name}</strong>
              <p>{msg.text}</p>
              <p style={{ fontSize: "0.8em", marginTop: 4 }}>
                {new Date(msg.created_at).toLocaleString()}
              </p>
            </div>
          ))}
      </div>
    </div>
  );
};

export default JuniorInbox;
