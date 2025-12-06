import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { FaEnvelopeOpenText, FaTimes } from "react-icons/fa";

const getSkills = (skillsData) => {
  if (!skillsData) return "None added";
  if (
    typeof skillsData === "object" &&
    skillsData !== null &&
    Array.isArray(skillsData)
  ) {
    return skillsData.join(" | ");
  }
  try {
    const parsed = JSON.parse(skillsData);
    if (Array.isArray(parsed)) {
      return parsed.join(" | ");
    }
    return String(parsed);
  } catch (e) {
    return String(skillsData);
  }
};

const Dashboard = ({ showNotification }) => {
  const [userData, setUserData] = useState(null);
  const [inboxModal, setInboxModal] = useState(false);

  const [inboxMessages, setInboxMessages] = useState([]);
  const [loadingInbox, setLoadingInbox] = useState(false);

  const [replyModal, setReplyModal] = useState({
    visible: false,
    toUserId: null,
    toName: "",
  });

  const [replyText, setReplyText] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await api.get("/profile/me");
        setUserData(res.data);
      } catch (err) {
        console.error("Error fetching user data:", err);
        showNotification("Session expired or invalid token.", "error");
        localStorage.removeItem("token");
        navigate("/");
      }
    };
    fetchUserData();
  }, [navigate, showNotification]);

  const fetchInbox = async () => {
    setLoadingInbox(true);
    const token = localStorage.getItem("token");

    try {
      const res = await api.get("/messages/inbox", {
        headers: { "x-auth-token": token },
      });
      setInboxMessages(res.data);
    } catch (err) {
      console.error("Inbox fetch error:", err);
    } finally {
      setLoadingInbox(false);
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim() || !replyModal.toUserId) return;

    const token = localStorage.getItem("token");

    try {
      await api.post(
        "/messages",
        {
          toUserId: replyModal.toUserId,
          text: replyText,
        },
        {
          headers: { "x-auth-token": token },
        }
      );

      alert(`Reply sent to ${replyModal.toName}`);
      setReplyModal({ visible: false, toUserId: null, toName: "" });
      setReplyText("");
    } catch (err) {
      console.error("Reply send error:", err);
      alert("Error sending reply. Please try again.");
    }
  };

  const renderUserSpecificContent = () => {
    if (!userData) {
      return (
        <div className="dashboard-content">
          <h3>Loading dashboard...</h3>
          <p>Please wait while we fetch your profile.</p>
        </div>
      );
    }

    const isSenior = userData.user_type === "senior";

    return (
      <div className="dashboard-layout">
        {/* Left panel – profile summary */}
        <div className="dashboard-profile-card">
          <h3>{isSenior ? "Mentor Dashboard" : "Student Dashboard"}</h3>
          <p className="profile-name">{userData.name}</p>
          <p className="profile-email">{userData.email}</p>
          <p className="profile-dept">Department: {userData.department}</p>
        </div>

        {/* Right panel – actions */}
        <div className="dashboard-actions-card">
          {isSenior ? (
            <>
              <h4>Your Mentor Overview</h4>
              <p>
                <strong>Skills:</strong> {getSkills(userData.skills)}
              </p>
              <p>
                <strong>Bio:</strong> {userData.bio || "None added"}
              </p>

              <div className="dashboard-actions-row">
                <button
                  onClick={() => {
                    setInboxModal(true);
                    fetchInbox();
                  }}
                  className="messages-button"
                >
                  <FaEnvelopeOpenText style={{ marginRight: 8 }} />
                  Check Messages
                </button>

                <button
                  onClick={() => navigate("/profile/senior/edit")}
                  className="edit-button"
                >
                  Update Profile
                </button>
              </div>

              <p className="status-message">
                Stay responsive to students who reach out for help with your
                skills.
              </p>
            </>
          ) : (
            <>
              <h4>Ready to find a mentor?</h4>
              <p className="status-message">
                Search seniors by skills or department and start a mentorship
                chat.
              </p>
              <button
                onClick={() => navigate("/search")}
                className="search-button login-button"
                style={{ maxWidth: 240 }}
              >
                Find a Senior Mentor
              </button>

              
              {/* NEW: Junior inbox button */}
              <button
                onClick={() => navigate("/inbox")}
                className="edit-button"
                style={{ marginTop: 10 }}
              >
                View Messages
              </button>
              
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="dashboard-container animated-slide-down">
      {renderUserSpecificContent()}

      {/* Inbox Modal */}
      {inboxModal && (
        <div
          className="modal-backdrop animated-fade-in"
          onClick={(e) => {
            if (e.target.classList.contains("modal-backdrop")) {
              setInboxModal(false);
            }
          }}
        >
          <div className="modal-content">
            <div className="modal-header">
              <h3>Inbox · New Mentorship Requests</h3>
              <FaTimes
                className="close-icon"
                onClick={() => setInboxModal(false)}
              />
            </div>

            <div className="chat-messages">
              {loadingInbox && <p>Loading messages...</p>}

              {!loadingInbox && inboxMessages.length === 0 && (
                <p>
                  No messages yet. Juniors will appear here when they contact
                  you.
                </p>
              )}

              {!loadingInbox &&
                inboxMessages.map((msg) => (
                  <div key={msg.id} className="mock-message">
                    <strong>{msg.from_name}</strong>
                    <p>{msg.text}</p>
                    <p style={{ fontSize: "0.8em", marginTop: 4 }}>
                      {new Date(msg.created_at).toLocaleString()}
                    </p>

                    <button
                      style={{
                        marginTop: 8,
                        padding: "4px 10px",
                        fontSize: "0.8rem",
                        borderRadius: "12px",
                        border: "1px solid #5b47b4",
                        background: "#fff",
                        color: "#5b47b4",
                        cursor: "pointer",
                      }}
                      onClick={() =>
                        setReplyModal({
                          visible: true,
                          toUserId: msg.from_user_id,
                          toName: msg.from_name,
                        })
                      }
                    >
                      Reply
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Reply Modal */}
      {replyModal.visible && (
        <div
          className="modal-backdrop animated-fade-in"
          onClick={(e) => {
            if (e.target.classList.contains("modal-backdrop")) {
              setReplyModal({ visible: false, toUserId: null, toName: "" });
              setReplyText("");
            }
          }}
        >
          <div className="modal-content">
            <div className="modal-header">
              <h3>Reply to {replyModal.toName}</h3>
              <FaTimes
                className="close-icon"
                onClick={() => {
                  setReplyModal({ visible: false, toUserId: null, toName: "" });
                  setReplyText("");
                }}
              />
            </div>

            <div className="chat-input-area">
              <textarea
                placeholder={`Write your reply to ${replyModal.toName}…`}
                rows={2}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <button className="send-button" onClick={handleSendReply}>
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
