import React, { useState } from "react";
import axios from "axios";
import { Table, TableBody, TableCell, TableHead, TableRow, Paper } from "@mui/material";
import "../styles/tableStyles.css";
import "../styles/buttonStyles.css";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';

function UploadHtmlPage() {
    const [file, setFile] = useState(null);
    const [scanResults, setScanResults] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [annotatedHtml, setAnnotatedHtml] = useState(null);

    function handleFileChange(event) {
        setFile(event.target.files[0]);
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
            return {
                ID: result.id,
                Impact: result.impact,
                Description: result.description,
                Nodes: result.nodes.map(node => node.html).join(", "),
                Fixes: result.nodes.map(node => node.failureSummary).join(", ")
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Scan Results");
        XLSX.writeFile(workbook, "scan-results.xlsx");
    };

    function annotateHtml(data) {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            let htmlContent = e.target.result;

            const parser = new DOMParser();
            const doc = parser.parseFromString(htmlContent, "text/html");

            data.forEach((violation) => {
                violation.nodes.forEach((node) => {
                    node.target.forEach((selector) => {
                        const elements = doc.querySelectorAll(selector);
                        elements.forEach((element) => {
                            element.style.backgroundColor = "yellow";
                            element.style.border = "2px solid red";
                            element.classList.add("highlight");
                            element.setAttribute("title", node.failureSummary); // Tooltip for details
                        });
                    });
                });
            });

            const annotatedHtml = doc.documentElement.outerHTML;
            setAnnotatedHtml(annotatedHtml); 
        };

        reader.readAsText(file); 
    }


    function handleUpload(event) {
        event.preventDefault();

        if (!file) {
            alert("Please select a file to upload.");
            return;
        }

        const formData = new FormData();
        formData.append("htmlFile", file);

        setIsLoading(true);

        axios
            .post("http://localhost:5000/uploadFile", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })
            .then(function (response) {
                console.log("Upload Results:", response.data);
                setScanResults(response.data);
                annotateHtml(response.data);
                alert("Upload completed. Check the results below.");
            })
            .catch(function (error) {
                console.error("Error:", error);
                alert(error.response?.data?.error || "Failed to upload the file. Please try again.");
            })
            .finally(function () {
                setIsLoading(false);
            });
    }

    return (
        <div style={{ textAlign: "center", marginTop: "50px" }}>
            <h2>Upload an HTML File</h2>
            <form onSubmit={handleUpload}>
                <input type="file" accept=".html" onChange={handleFileChange} className="styledInput" />
                <button type="submit" disabled={isLoading} className="styledButton">
                    {isLoading ? "Uploading..." : "Upload and Scan"}
                </button>
            </form>
            {scanResults && (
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

            {annotatedHtml && (
                <div style={{ marginTop: "30px", textAlign: "left" }}>
                    <h3>Annotated HTML:</h3>
                    <div
                        dangerouslySetInnerHTML={{ __html: annotatedHtml }}
                        style={{
                            padding: "20px",
                            backgroundColor: "#333",
                            border: "1px solid #444",
                            borderRadius: "5px",
                            overflowX: "auto",
                        }}
                    />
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

export default UploadHtmlPage;
