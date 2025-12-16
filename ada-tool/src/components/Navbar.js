import React from "react";
import { Link } from "react-router-dom";

function Navbar() {
    return (
        <nav style={styles.navbar}>
            <Link to="/" style={styles.link}>Home</Link>
            <Link to="/upload-html" style={styles.link}>Upload HTML</Link>
            <Link to="/scan-url" style={styles.link}>Scan URL</Link>
        </nav>
    );
}

const styles = {
    navbar: {
        display: "flex",
        justifyContent: "center",
        padding: "10px",
        backgroundColor: "#333",
    },
    link: {
        margin: "0 15px",
        textDecoration: "none",
        color: "white",
        fontSize: "18px",
    },
};

export default Navbar;
