import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';

// Page Components
import Home from '../pages/Home/Home';
import Venue from '../pages/Venue/Venue';
import Speaker from '../pages/Speaker/Speaker';
import Contact from '../pages/Contact/contact';
import Agenda from '../pages/Agenda/agenda';
import AdvisoryBoard from '../pages/AdvisoryBoard/AdvisoryBoardPage';
import OrganizingCom from '../pages/OrganizingCommittee/OrganizingCommitteePage';
import ResearchCom from '../pages/Researchandreview/Researchandreview';
import RegistrationForm from '../pages/Register/RegisterForm';
import SubmissionStatusTracker from '../pages/statustracker/SubmissionStatusTracker';
import ConferenceTracksPage from '../pages/ConferenceTrack/ConferenceTracksPage';
import Journal from '../pages/Journal/journal';
import FeeStructure from '../pages/FeeStructure/FeeStructure';
import TeamProfile from '../pages/TeamProfile/TeamProfile';
import PaperSubmission from '../pages/PaperSubmission/PaperSubmission';
import ScrollToTop from '../scrolltop/ScrollToTop';
import TicketPage from '../pages/TicketPage/TicketPage';

// Layout & Auth Components
import Navbar from '../header/Navbar';
import Footer from '../Footer/Footer';
import Modal from '../pages/Login/Modal';
import SignInForm from '../pages/Login/Signin';
import SignUpForm from '../pages/Login/LoginForm';

// --- LOADER COMPONENT ---
const FullPageLoader = ({ message = "Loading..." }) => (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">{message}</p>
        </div>
    </div>
);

// --- UPDATED Protected Route Component ---
const ProtectedRoute = ({ 
    children, 
    user, 
    isLoadingSession, 
    onOpenLogin, 
    onOpenSignup
}) => {
    const [showAuthOptions, setShowAuthOptions] = useState(false);
    
    useEffect(() => {
        // Wait for the session check to finish
        if (isLoadingSession) {
            return;
        }

        // If no user after loading, show auth options instead of automatically opening modal
        if (!user) {
            setShowAuthOptions(true);
        }
    }, [user, isLoadingSession]);

    // 1. If session is loading, show a loader
    if (isLoadingSession) {
        return <FullPageLoader message="Loading session..." />;
    }

    // 2. If loading is done AND we have a user, show the page
    if (user) {
        return children;
    }

    // 3. If loading is done and we have NO user, show auth options
    if (showAuthOptions) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full space-y-8 text-center">
                    <div>
                        <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                            Authentication Required
                        </h2>
                        <p className="mt-2 text-sm text-gray-600">
                            Please log in or create an account to access this page.
                        </p>
                    </div>
                    
                    <div className="mt-8 space-y-4">
                        <button
                            onClick={onOpenLogin}
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            Sign In to Existing Account
                        </button>
                        
                        <button
                            onClick={onOpenSignup}
                            className="w-full flex justify-center py-3 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            Create New Account
                        </button>
                    </div>
                    
                    <div className="mt-6">
                        <p className="text-xs text-gray-500">
                            You'll be redirected to your requested page after successful authentication.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // 4. Default return while checking (shouldn't reach here due to isLoadingSession check)
    return <FullPageLoader message="Checking authentication..." />;
};

const AppLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    
    // Global state for the entire application
    const [user, setUser] = useState(null);
    const [isLoadingSession, setIsLoadingSession] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [authMode, setAuthMode] = useState('signin');
    const TOKEN_EXPIRY = 12 * 60 * 60 * 1000; // 12 hours

    // Session Check
    useEffect(() => {
        const checkUserSession = () => {
            setIsLoadingSession(true);
            try {
                const token = localStorage.getItem('token');
                const userData = localStorage.getItem('user');
                const loginTime = localStorage.getItem('loginTime');

                if (token && userData && loginTime) {
                    const now = Date.now();
                    if (now - parseInt(loginTime, 10) > TOKEN_EXPIRY) {
                        localStorage.clear();
                        setUser(null);
                    } else {
                        try {
                            setUser(JSON.parse(userData));
                        } catch (error) {
                            console.error("Failed to parse user data from storage", error);
                            localStorage.clear();
                            setUser(null);
                        }
                    }
                } else {
                    setUser(null);
                }
            } catch (err) {
                console.error("Error during session check:", err);
                localStorage.clear();
                setUser(null);
            } finally {
                setIsLoadingSession(false);
            }
        };
        
        checkUserSession();
    }, [navigate]);

    // Manage body class for homepage's transparent navbar
    useEffect(() => {
        if (location.pathname === '/') {
            document.body.classList.add('is-home-page');
        } else {
            document.body.classList.remove('is-home-page');
        }
        return () => document.body.classList.remove('is-home-page');
    }, [location.pathname]);

    // Authentication Handlers
    const handleAuthSuccess = (responseData) => {
        if (!responseData || !responseData.token) {
            console.error("Auth success response is invalid:", responseData);
            return;
        }

        const { token, ...userData } = responseData;
        
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', token);
        localStorage.setItem('loginTime', Date.now().toString());
        setUser(userData);
        setIsModalOpen(false);
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        localStorage.removeItem('loginTime');
        setUser(null);
        navigate('/');
    };

    // Separate handlers for login and signup
    const handleOpenLogin = () => {
        setAuthMode('signin');
        setIsModalOpen(true);
    };

    const handleOpenSignup = () => {
        setAuthMode('signup');
        setIsModalOpen(true);
    };
    
    const handleCloseLogin = () => setIsModalOpen(false);

    // Switch handlers for the modal forms
    const handleSwitchToSignup = () => {
        setAuthMode('signup');
    };

    const handleSwitchToSignin = () => {
        setAuthMode('signin');
    };

    return (
        <>
            <Navbar user={user} onLogout={handleLogout} onOpenLogin={handleOpenLogin} />
            <main>
                <ScrollToTop />
                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home user={user} onOpenLogin={handleOpenLogin} />} />
                    <Route path="/venue" element={<Venue />} />
                    <Route path="/speaker" element={<Speaker />} />
                    <Route path="/contact" element={<Contact onOpenLogin={handleOpenLogin} />} />
                    <Route path="/agenda" element={<Agenda />} />
                    <Route path="/committees/advisory-board" element={<AdvisoryBoard />} />
                    <Route path="/committees/organizing-committee" element={<OrganizingCom />} />
                    <Route path="/committees/research-and-review-committee" element={<ResearchCom />} />
                    <Route path="/conferencetrack" element={<ConferenceTracksPage />} />
                    <Route path="/journal" element={<Journal />} />
                    <Route path="/feestructure" element={<FeeStructure onOpenLogin={handleOpenLogin} />} />
                    
                    {/* Protected Routes */}
                    <Route 
                        path="/team" 
                        element={
                            <ProtectedRoute 
                                user={user} 
                                isLoadingSession={isLoadingSession} 
                                onOpenLogin={handleOpenLogin}
                                onOpenSignup={handleOpenSignup}
                            >
                                <TeamProfile />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/register" 
                        element={
                            <ProtectedRoute 
                                user={user} 
                                isLoadingSession={isLoadingSession} 
                                onOpenLogin={handleOpenLogin}
                                onOpenSignup={handleOpenSignup}
                            >
                                <RegistrationForm />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/status" 
                        element={
                            <ProtectedRoute 
                                user={user} 
                                isLoadingSession={isLoadingSession} 
                                onOpenLogin={handleOpenLogin}
                                onOpenSignup={handleOpenSignup}
                            >
                                <SubmissionStatusTracker />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/paper-submission" 
                        element={
                            <ProtectedRoute 
                                user={user} 
                                isLoadingSession={isLoadingSession} 
                                onOpenLogin={handleOpenLogin}
                                onOpenSignup={handleOpenSignup}
                            >
                                <PaperSubmission />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/ticket" 
                        element={
                            <ProtectedRoute 
                                user={user} 
                                isLoadingSession={isLoadingSession} 
                                onOpenLogin={handleOpenLogin}
                                onOpenSignup={handleOpenSignup}
                            >
                                <TicketPage />
                            </ProtectedRoute>
                        } 
                    />

                    {/* Fallback route for 404 pages */}
                    <Route path="*" element={<div className="min-h-screen flex items-center justify-center">
                        <div className="text-center">
                            <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
                            <p className="text-xl text-gray-600">Page not found</p>
                        </div>
                    </div>} />
                </Routes>
            </main>
            <Footer />

            {/* Login/Signup Modal managed globally */}
            <Modal isOpen={isModalOpen} onClose={handleCloseLogin}>
                {authMode === 'signin' ? (
                    <SignInForm 
                        onSwitch={handleSwitchToSignup} 
                        onClose={handleCloseLogin}
                        onLoginSuccess={handleAuthSuccess}
                    />
                ) : (
                    <SignUpForm 
                        onSwitch={handleSwitchToSignin} 
                        onClose={handleCloseLogin} 
                        onSignUpSuccess={handleAuthSuccess}
                    />
                )}
            </Modal>
        </>
    );
};

const AppRoutes = () => {
    return (
        <Router>
            <AppLayout />
        </Router>
    );
};

export default AppRoutes;