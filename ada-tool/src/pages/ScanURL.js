import React, { useState } from "react";
import axios from "axios";
import { Table, TableBody, TableCell, TableHead, TableRow, Paper } from "@mui/material";
import "../styles/buttonStyles.css";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';


function ScanURLPage() {
    const [url, setUrl] = useState("");
    const [scanResults, setScanResults] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [tool, setTool] = useState("axe");

    function handleSubmit(event) {
        event.preventDefault();
        if (!url.startsWith("http://") && !url.startsWith("https://")) {
            alert("Please enter a valid URL starting with http:// or https://");
            return;
        }

        setIsLoading(true);
        let endpoint = "";

        endpoint = (tool === "pa11y") ? "http://localhost:5000/scanPa11y" : "http://localhost:5000/scanAxe";

        axios
            .post(endpoint, { url: url })
            .then(function (response) {
                console.log("Scan Results:", response.data);
                setScanResults(response.data);
                setIsLoading(false);
                alert("Scan completed. Check the results below.");
            })
            .catch(function (error) {
                console.error("Error:", error);
                setIsLoading(false);
                alert("Failed to scan the website. Please try again.");
            });
    }

    const exportToPDF = () => {
        const input = document.getElementById('scan-results');
        html2canvas(input)
            .then((canvas) => {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF();
                pdf.addImage(imgData, 'PNG', 10, 10);
                pdf.save('scan-results.pdf');
            });
    };

    const exportToExcel = () => {
        const data = scanResults.map((result, index) => {
            if (tool === "axe") {
                return {
                    ID: result.id,
                    Impact: result.impact,
                    Description: result.description,
                    Nodes: result.nodes.map(node => node.html).join(", "),
                    Fixes: result.nodes.map(node => node.failureSummary).join(", ")
                };
            } else {
                return {
                    Issue: result.code,
                    Impact: result.type,
                    Description: result.message,
                    Help: result.context
                };
            }
        });

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Scan Results");
        XLSX.writeFile(workbook, "scan-results.xlsx");
    };

    return (
        <div style={{ textAlign: "center", marginTop: "50px" }}>
            <h2>Enter a URL</h2>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Enter website URL"
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                    className="styledInput"
                />
                <div style={{ marginTop: "10px" }}>
                    <button type="button" onClick={() => { setTool("pa11y"); setScanResults(null); }} className="styledButton">
                        Use Pa11y
                    </button>
                    <button type="button" onClick={() => { setTool("axe"); setScanResults(null); }} className="styledButton">
                        Use Axe
                    </button>
                </div>
                <button type="submit" className="styledButton">Scan</button>
            </form>

            {isLoading && <p>Loading scan results...</p>}

            {scanResults && !isLoading && tool == "axe" && (
                <div id="scan-results">
                    <h3>Scan Results</h3>
                    {scanResults.length === 0 ? (
                        <p>No accessibility violations found!</p>
                    ) : (
                        <Paper className="table-container">
                            <Table className="table">
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>ID</strong></TableCell>
                                        <TableCell><strong>Impact</strong></TableCell>
                                        <TableCell><strong>Description</strong></TableCell>
                                        <TableCell><strong>Nodes</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {scanResults.map((violation, index) => (
                                        <TableRow key={index}>
                                            <TableCell className="tableContent">{violation.id}</TableCell>
                                            <TableCell className="tableContent">{violation.impact}</TableCell>
                                            <TableCell className="tableContent">{violation.description}</TableCell>
                                            <TableCell className="tableContent">
                                                <ul>
                                                    {violation.nodes.map((node, nodeIndex) => (
                                                        <div>
                                                            <li key={nodeIndex}>{node.html}</li>
                                                            <li>{node.failureSummary}</li>
                                                        </div>
                                                    ))}
                                                </ul>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Paper>
                    )}
                </div>
            )}

            {scanResults && !isLoading && tool == "pa11y" && (
                <div id="scan-results">
                    <h3>Scan Results</h3>
                    {scanResults.length === 0 ? (
                        <p>No accessibility violations found!</p>
                    ) : (
                        <Paper className="table-container">
                            <Table className="table">
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>Issue</strong></TableCell>
                                        <TableCell><strong>Impact</strong></TableCell>
                                        <TableCell><strong>Decription</strong></TableCell>
                                        <TableCell><strong>Help</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {scanResults.map((violation, index) => (
                                        <TableRow key={index}>
                                            <TableCell className="tableContent">{violation.code}</TableCell>
                                            <TableCell className="tableContent">{violation.type}</TableCell>
                                            <TableCell className="tableContent">{violation.message}</TableCell>
                                            <TableCell className="tableContent">{violation.context}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Paper>
                    )}
                </div>
            )}

            {scanResults && !isLoading && (
                <div>
                    <button onClick={exportToPDF} className="styledButton">Export to PDF</button>
                    <button onClick={exportToExcel} className="styledButton">Export to Excel</button>
                </div>
            )}
        </div>
    );
}

export default ScanURLPage;
