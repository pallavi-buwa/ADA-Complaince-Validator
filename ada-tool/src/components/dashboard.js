import { Table, TableBody, TableCell, TableHead, TableRow, Paper } from "@mui/material";

function Dashboard({ reports }) {
    return (
        <Paper>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell>URL</TableCell>
                        <TableCell>Compliance Level</TableCell>
                        <TableCell>Critical Issues</TableCell>
                        <TableCell>Moderate Issues</TableCell>
                        <TableCell>Minor Issues</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {reports.map((report, index) => (
                        <TableRow key={index}>
                            <TableCell>{report.url}</TableCell>
                            <TableCell>{report.complianceLevel}</TableCell>
                            <TableCell>{report.critical}</TableCell>
                            <TableCell>{report.moderate}</TableCell>
                            <TableCell>{report.minor}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Paper>
    );
}
