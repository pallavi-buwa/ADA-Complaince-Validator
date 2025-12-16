import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import UploadHtmlPage from "./pages/UploadHTML";
import ScanUrlPage from "./pages/ScanURL";
import Navbar from "./components/Navbar";
import "./styles/global.css";

function App() {
    return (
        <Router>
            <Navbar />
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/upload-html" element={<UploadHtmlPage />} />
                <Route path="/scan-url" element={<ScanUrlPage />} />
            </Routes>
        </Router>
    );
}

export default App;
