
import React from 'react';
import './FeeStructure.css';
import { useNavigate } from "react-router-dom";
// Make sure FaHandshake is imported
import { FaUserGraduate, FaChalkboardTeacher, FaBuilding, FaRegCalendarAlt, FaClock, FaInfoCircle, FaHandshake } from 'react-icons/fa';

// --- DATA REMAINS THE SAME ---
const feeData = [
  {
    icon: <FaUserGraduate />,
    category: 'Student (with ID)',
    prices: { early: '10,000', regular: '12,000' },
    featured: false,
    isOffer: false, // Flag to identify card type
  },
  {
    icon: <FaChalkboardTeacher />,
    category: 'Academic/Researcher',
    prices: { early: '13,000', regular: '15,000' },
    featured: true,
    isOffer: false, // Flag to identify card type
  },
  {
    icon: <FaBuilding />,
    category: 'Industry/Corporate',
    prices: { early: '16,000', regular: '18,000' },
    featured: false,
    isOffer: false, // Flag to identify card type
  },
  {
    icon: <FaHandshake />,
    category: 'KSRCE & INIT Collaboration',
    prices: null, // No prices for this card
    featured: true, // Make it stand out
    isOffer: true,  // This is the key
    offerText: 'Attendees from collaborating institutions are eligible for a ₹2,000 discount on their final registration fee.'
  }
];

const importantNotes = [
  { icon: <FaRegCalendarAlt />, title: 'Early Bird Deadline', text: 'Before 31st January 2026' },
  { icon: <FaClock />, title: 'Regular Payment Deadline', text: 'Before 20th February 2026' },
];
// --- END OF DATA ---


const FeeStructure = ({ onOpenLogin }) => {
  const navigate = useNavigate();

  const handleRegisterClick = () => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/register");
    } else {
      onOpenLogin();
    }
  };

  return (
    <section className="fees-page-section">
      <div className="container">
        {/* --- (Header, Notes, Disclaimer are unchanged) --- */}
        <div className="fees-header">
          <h2>International Conference Fee Structure</h2>
          <p>All prices are in Indian Rupees (INR). Choose the plan that suits you best and register early to save!</p>
        </div>

        <div className="fees-notes-section">
          <h3 className="notes-title">Important Dates</h3>
          <div className="notes-grid">
            {importantNotes.map((note, index) => (
              <div className="note-item" key={index}>
                <div className="note-icon">{note.icon}</div>
                <div className="note-text">
                  <strong>{note.title}:</strong> {note.text}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="fees-disclaimer">
  <div className="disclaimer-icon"><FaInfoCircle /></div>
  <div className="disclaimer-text">
    <strong>Please Note:</strong> The conference fee applies to the first participant (team lead) registered. This person will be the <em>main author</em> for the paper.
  </div>
</div>


        {/* --- (End of unchanged sections) --- */}


        {/* --- FEE CARDS GRID --- */}
        <div className="fees-grid-layout">
          <div className="fees-row">
            {feeData.map((fee, index) => (
              <div className={`fee-card ${fee.featured ? 'featured' : ''}`} key={index}>

                {fee.featured && <div className="featured-badge">
                  {fee.isOffer ? 'Special Offer' : 'Most Popular'}
                </div>}

                <div className="fee-card-icon">{fee.icon}</div>
                <h3 className="fee-card-category">{fee.category}</h3>

                {fee.isOffer ? (
                  <div className="offer-details">
                    <p>{fee.offerText}</p>
                  </div>
                ) : (
                  <ul className="price-list">
                    <li className="price-item early-bird">
                      <span className="price-label">Early Bird</span>
                      <span className="price-value">₹{fee.prices.early}</span>
                    </li>
                    <li className="price-item">
                      <span className="price-label">Regular</span>
                      <span className="price-value">₹{fee.prices.regular}</span>
                    </li>
                  </ul>
                )}

                {/* --- ✅ CHANGE HERE --- */}
                {/* The {!fee.isOffer} condition is removed */}
                {/* Button now shows on all cards */}
                <button className="btn-register" onClick={handleRegisterClick}>
                  Register Now
                </button>
                {/* --- END OF CHANGE --- */}

              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeeStructure;

