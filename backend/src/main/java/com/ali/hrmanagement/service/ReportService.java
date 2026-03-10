package com.ali.hrmanagement.service;

import com.ali.hrmanagement.entity.Employee;
import com.ali.hrmanagement.entity.LeaveRequest;
import com.ali.hrmanagement.repository.EmployeeRepository;
import com.ali.hrmanagement.repository.LeaveRequestRepository;
import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class ReportService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private LeaveRequestRepository leaveRequestRepository;

    public byte[] exportEmployeesToExcel() {
        List<Employee> employees = employeeRepository.findAll();
        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Employees");

            // Header row
            Row header = sheet.createRow(0);
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);

            String[] columns = {"ID", "First Name", "Last Name", "Email", "Phone", "Department",
                    "Contract Type", "Start Date", "Role", "Status"};
            for (int i = 0; i < columns.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerStyle);
                sheet.setColumnWidth(i, 4000);
            }

            // Data rows
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
            int rowNum = 1;
            for (Employee emp : employees) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(emp.getId());
                row.createCell(1).setCellValue(emp.getFirstName() != null ? emp.getFirstName() : "");
                row.createCell(2).setCellValue(emp.getLastName() != null ? emp.getLastName() : "");
                row.createCell(3).setCellValue(emp.getUser() != null ? emp.getUser().getEmail() : "");
                row.createCell(4).setCellValue(emp.getPhone() != null ? emp.getPhone() : "");
                row.createCell(5).setCellValue(emp.getDepartment() != null ? emp.getDepartment().getName() : "");
                row.createCell(6).setCellValue(emp.getContractType() != null ? emp.getContractType().name() : "");
                row.createCell(7).setCellValue(emp.getStartDate() != null ? emp.getStartDate().format(formatter) : "");
                row.createCell(8).setCellValue(emp.getUser() != null && emp.getUser().getRole() != null ? emp.getUser().getRole().name() : "");
                row.createCell(9).setCellValue(emp.getStatus() != null ? emp.getStatus().name() : "");
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate employees Excel report", e);
        }
    }

    public byte[] exportLeavesToExcel(LocalDate startDate, LocalDate endDate) {
        List<LeaveRequest> leaves = leaveRequestRepository.findByDateRange(startDate, endDate);
        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Leave Requests");

            Row header = sheet.createRow(0);
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);

            String[] columns = {"ID", "Employee", "Director", "Start Date", "End Date", "Days", "Status", "Note"};
            for (int i = 0; i < columns.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerStyle);
                sheet.setColumnWidth(i, 4000);
            }

            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd");
            int rowNum = 1;
            for (LeaveRequest lr : leaves) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(lr.getId());
                String empName = lr.getEmployee().getFirstName() + " " + lr.getEmployee().getLastName();
                row.createCell(1).setCellValue(empName);
                String dirName = lr.getDirector() != null
                        ? lr.getDirector().getFirstName() + " " + lr.getDirector().getLastName() : "";
                row.createCell(2).setCellValue(dirName);
                row.createCell(3).setCellValue(lr.getStartDate() != null ? lr.getStartDate().format(fmt) : "");
                row.createCell(4).setCellValue(lr.getEndDate() != null ? lr.getEndDate().format(fmt) : "");
                row.createCell(5).setCellValue(lr.getTotalDays() != null ? lr.getTotalDays().doubleValue() : 0);
                row.createCell(6).setCellValue(lr.getStatus() != null ? lr.getStatus().name() : "");
                row.createCell(7).setCellValue(lr.getEmployeeNote() != null ? lr.getEmployeeNote() : "");
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate leaves Excel report", e);
        }
    }

    public byte[] exportEmployeesToPdf() {
        List<Employee> employees = employeeRepository.findAll();
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            Document document = new Document(PageSize.A4.rotate());
            PdfWriter.getInstance(document, out);
            document.open();

            com.lowagie.text.Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16);
            Paragraph title = new Paragraph("Employee Report", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(20);
            document.add(title);

            PdfPTable table = new PdfPTable(6);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{1, 2, 2, 3, 2, 2});

            com.lowagie.text.Font headFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10);
            for (String col : new String[]{"ID", "First Name", "Last Name", "Email", "Department", "Status"}) {
                PdfPCell cell = new PdfPCell(new Phrase(col, headFont));
                cell.setBackgroundColor(new java.awt.Color(63, 81, 181));
                cell.setPadding(5);
                table.addCell(cell);
            }

            com.lowagie.text.Font dataFont = FontFactory.getFont(FontFactory.HELVETICA, 9);
            for (Employee emp : employees) {
                table.addCell(new Phrase(String.valueOf(emp.getId()), dataFont));
                table.addCell(new Phrase(emp.getFirstName() != null ? emp.getFirstName() : "", dataFont));
                table.addCell(new Phrase(emp.getLastName() != null ? emp.getLastName() : "", dataFont));
                table.addCell(new Phrase(emp.getUser() != null ? emp.getUser().getEmail() : "", dataFont));
                table.addCell(new Phrase(emp.getDepartment() != null ? emp.getDepartment().getName() : "", dataFont));
                table.addCell(new Phrase(emp.getStatus() != null ? emp.getStatus().name() : "", dataFont));
            }

            document.add(table);
            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate employees PDF report", e);
        }
    }
}
