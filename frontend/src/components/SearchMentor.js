// // src/components/SearchMentor.js
// import React, { useState } from 'react';
// import axios from 'axios';
// import {
//   FaSearch,
//   FaUser,
//   FaCode,
//   FaBook,
//   FaTimes,
//   FaPaperPlane,
// } from 'react-icons/fa';

// const SearchMentor = () => {
//   const [query, setQuery] = useState('');
//   const [results, setResults] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [message, setMessage] = useState(
//     'Enter a name, skill, or department to find a mentor.'
//   );

//   // Chat modal ke liye: ab mentorId bhi store karenge
//   const [chatModal, setChatModal] = useState({
//     visible: false,
//     mentorId: null,
//     mentorName: '',
//   });
//   const [chatText, setChatText] = useState('');

//   const handleSearch = async (e) => {
//     e.preventDefault();
//     if (!query.trim()) return;

//     setLoading(true);
//     setMessage('Searching...');

//     const token = localStorage.getItem('token');
//     const config = {
//       headers: { 'x-auth-token': token },
//       params: { query },
//     };

//     try {
//       const res = await axios.get(
//         'http://localhost:5000/api/profile/search',
//         config
//       );
//       setResults(res.data);
//       setMessage(
//         res.data.length
//           ? `Found ${res.data.length} mentor(s).`
//           : 'No mentors found matching your query.'
//       );
//     } catch (err) {
//       console.error('Search error:', err);
//       setResults([]);
//       setMessage(
//         'Error performing search. Please ensure you are logged in as a Junior.'
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   const renderSkills = (skillsJson) => {
//     if (!skillsJson) return 'None added';
//     try {
//       const parsed = JSON.parse(skillsJson);
//       if (Array.isArray(parsed)) return parsed.join(' • ');
//       return String(parsed);
//     } catch {
//       return String(skillsJson);
//     }
//   };

//   // Mentor object se id + name le lo
//   const openChat = (mentor) => {
//     const mentorId = mentor.id || mentor._id; // MySQL ka id ya _id jo bhi aa raha ho
//     setChatModal({
//       visible: true,
//       mentorId,
//       mentorName: mentor.name,
//     });
//     setChatText('');
//   };

//   // REAL send message: /api/messages pe POST
//   const handleSendMessage = async () => {
//     if (!chatText.trim() || !chatModal.mentorId) return;

//     const token = localStorage.getItem('token');

//     try {
//       await axios.post(
//         'http://localhost:5000/api/messages',
//         {
//           toUserId: chatModal.mentorId,
//           text: chatText,
//         },
//         {
//           headers: { 'x-auth-token': token },
//         }
//       );

//       alert(`Message sent to ${chatModal.mentorName}!`);
//       setChatModal({ visible: false, mentorId: null, mentorName: '' });
//       setChatText('');
//     } catch (err) {
//       console.error('Send message error:', err);
//       alert('Error sending message. Please try again.');
//     }
//   };

//   return (
//     <>
//       {/* White card like screenshot */}
//       <div className="search-page">
//         <div className="search-card animated-slide-down">
//           <h2 className="search-title">Find Your Senior Mentor</h2>

//           <form onSubmit={handleSearch} className="search-row">
//             <div className="search-input-wrapper">
//               <FaSearch className="search-input-icon" />
//               <input
//                 type="text"
//                 placeholder="Search by Name, Dept, or Skill (e.g., React, CSE)"
//                 value={query}
//                 onChange={(e) => setQuery(e.target.value)}
//               />
//             </div>
//             <button
//               type="submit"
//               className="search-btn"
//               disabled={loading}
//             >
//               {loading ? 'SEARCHING...' : 'SEARCH'}
//             </button>
//           </form>

//           <p className="search-helper">
//             Enter a name, skill, or department to find a mentor.
//           </p>

//           {/* Results list (inside same card, below helper) */}
//           {results.length > 0 && (
//             <div className="mentor-results">
//               {results.map((mentor) => (
//                 <article
//                   key={mentor.id || mentor._id}
//                   className="mentor-result-card animated-fade-in"
//                 >
//                   <header className="mentor-result-header">
//                     <div className="mentor-avatar">
//                       <FaUser />
//                     </div>
//                     <div>
//                       <h3>{mentor.name}</h3>
//                       <p className="mentor-meta">
//                         <FaBook style={{ marginRight: 6 }} />
//                         {mentor.department}
//                       </p>
//                     </div>
//                   </header>

//                   <p className="mentor-meta">
//                     <FaCode style={{ marginRight: 6 }} />
//                     {renderSkills(mentor.skills)}
//                   </p>

//                   <p className="mentor-bio">
//                     {mentor.bio || 'No bio available yet.'}
//                   </p>

//                   <button
//                     className="mentor-chat-btn"
//                     onClick={() => openChat(mentor)}
//                   >
//                     Start Chat
//                   </button>
//                 </article>
//               ))}
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Chat modal */}
//       {chatModal.visible && (
//         <div
//           className="modal-backdrop animated-fade-in"
//           onClick={(e) => {
//             if (e.target.classList.contains('modal-backdrop')) {
//               setChatModal({ visible: false, mentorId: null, mentorName: '' });
//               setChatText('');
//             }
//           }}
//         >
//           <div className="modal-content">
//             <div className="modal-header">
//               <h3>Chat with {chatModal.mentorName}</h3>
//               <FaTimes
//                 className="close-icon"
//                 onClick={() => {
//                   setChatModal({ visible: false, mentorId: null, mentorName: '' });
//                   setChatText('');
//                 }}
//               />
//             </div>

//             <div className="chat-messages">
//               <div className="mock-message">
//                 <strong>System</strong>
//                 <p>
//                   Your first message will be delivered to the selected senior.
//                   Future messages can be shown here after real-time integration.
//                 </p>
//               </div>
//             </div>

//             <div className="chat-input-area">
//               <textarea
//                 placeholder={`Say hi to ${chatModal.mentorName}…`}
//                 rows={1}
//                 value={chatText}
//                 onChange={(e) => setChatText(e.target.value)}
//               />
//               <button className="send-button" onClick={handleSendMessage}>
//                 <FaPaperPlane />
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default SearchMentor;











// Modal, chatModal, chatText, handleSendMessage sab hat gaye.
// src/components/SearchMentor.js
import React, { useState } from 'react';
import axios from 'axios';
import {
  FaSearch,
  FaUser,
  FaCode,
  FaBook,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const SearchMentor = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(
    'Enter a name, skill, or department to find a mentor.'
  );

  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setMessage('Searching...');

    const token = localStorage.getItem('token');
    const config = {
      headers: { 'x-auth-token': token },
      params: { query },
    };

    try {
      const res = await axios.get(
        'http://localhost:5000/api/profile/search',
        config
      );
      setResults(res.data);
      setMessage(
        res.data.length
          ? `Found ${res.data.length} mentor(s).`
          : 'No mentors found matching your query.'
      );
    } catch (err) {
      console.error('Search error:', err);
      setResults([]);
      setMessage(
        'Error performing search. Please ensure you are logged in as a Junior.'
      );
    } finally {
      setLoading(false);
    }
  };

  const renderSkills = (skillsJson) => {
    if (!skillsJson) return 'None added';
    try {
      const parsed = JSON.parse(skillsJson);
      if (Array.isArray(parsed)) return parsed.join(' • ');
      return String(parsed);
    } catch {
      return String(skillsJson);
    }
  };

  return (
    <div className="search-page">
      <div className="search-card animated-slide-down">
        <h2 className="search-title">Find Your Senior Mentor</h2>

        <form onSubmit={handleSearch} className="search-row">
          <div className="search-input-wrapper">
            <FaSearch className="search-input-icon" />
            <input
              type="text"
              placeholder="Search by Name, Dept, or Skill (e.g., React, CSE)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="search-btn"
            disabled={loading}
          >
            {loading ? 'SEARCHING...' : 'SEARCH'}
          </button>
        </form>

        <p className="search-helper">
          {message}
        </p>

        {/* Results list (inside same card, below helper) */}
        {results.length > 0 && (
          <div className="mentor-results">
            {results.map((mentor) => (
              <article
                key={mentor.id || mentor._id}
                className="mentor-result-card animated-fade-in"
              >
                <header className="mentor-result-header">
                  <div className="mentor-avatar">
                    <FaUser />
                  </div>
                  <div>
                    <h3>{mentor.name}</h3>
                    <p className="mentor-meta">
                      <FaBook style={{ marginRight: 6 }} />
                      {mentor.department}
                    </p>
                  </div>
                </header>

                <p className="mentor-meta">
                  <FaCode style={{ marginRight: 6 }} />
                  {renderSkills(mentor.skills)}
                </p>

                <p className="mentor-bio">
                  {mentor.bio || 'No bio available yet.'}
                </p>

                <button
                  className="mentor-chat-btn"
                  onClick={() =>
                    navigate(`/chat/${mentor.id || mentor._id}`, {
                      state: { otherName: mentor.name },
                    })
                  }
                >
                  Start Chat
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchMentor;
