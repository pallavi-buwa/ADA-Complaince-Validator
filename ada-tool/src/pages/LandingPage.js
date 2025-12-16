import React from "react";
import { Link } from "react-router-dom";

function LandingPage() {
    return (
        <div style={{ textAlign: "center", marginTop: "50px" }}>
            <h1>Welcome to the ADA Compliance Tool</h1>
            <p>Scan websites or HTML files for accessibility issues effortlessly.</p>
            <div>
                <Link to="/upload-html" style={styles.link}>
                    Upload HTML File
                </Link>
                <Link to="/scan-url" style={styles.link}>
                    Scan URL
                </Link>
            </div>
        </div>
    );
}

const styles = {
    link: {
        display: "inline-block",
        margin: "20px",
        padding: "10px 20px",
        textDecoration: "none",
        color: "white",
        backgroundColor: "#07386c",
        borderRadius: "5px",
        fontSize: "18px",
    },
};

export default LandingPage;
