package com.ali.hrmanagement.service;

import com.ali.hrmanagement.entity.Employee;
import com.ali.hrmanagement.entity.LeaveRequest;
import com.ali.hrmanagement.entity.Notification;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${app.frontend-url:http://localhost:5175}")
    private String frontendUrl;

    public void sendWelcomeEmail(Employee employee, String tempPassword) {
        if (mailSender == null) return;
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(employee.getEmail());
            helper.setSubject("Welcome to HR Management System");
            helper.setText(buildWelcomeEmailBody(employee, tempPassword), true);
            mailSender.send(message);
        } catch (MessagingException e) {
            // Log and continue - email failure should not block employee creation
        }
    }

    public void sendLeaveStatusEmail(Employee employee, LeaveRequest leaveRequest) {
        if (mailSender == null) return;
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(employee.getEmail());
            String status = leaveRequest.getStatus().name();
            helper.setSubject("Leave Request " + status);
            helper.setText(buildLeaveStatusBody(employee, leaveRequest), true);
            mailSender.send(message);
        } catch (MessagingException e) {
            // Swallow
        }
    }

    public void sendLowBalanceWarning(Employee employee, double remainingDays) {
        if (mailSender == null) return;
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(employee.getEmail());
            helper.setSubject("Low Vacation Balance Warning");
            helper.setText("<p>Dear " + employee.getFirstName() + ",</p>"
                    + "<p>Your vacation balance is low: <strong>" + remainingDays + " days</strong> remaining.</p>", true);
            mailSender.send(message);
        } catch (MessagingException e) {
            // Swallow
        }
    }

    public void sendAlertNotification(String toEmail, Notification notification) {
        if (mailSender == null) return;
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(toEmail);
            helper.setSubject("[ALERT] " + notification.getTitle());
            helper.setText("<h3>" + notification.getTitle() + "</h3><p>" + notification.getMessage() + "</p>", true);
            mailSender.send(message);
        } catch (MessagingException e) {
            // Swallow
        }
    }

    private String buildWelcomeEmailBody(Employee employee, String tempPassword) {
        return "<div style='font-family: Arial, sans-serif;'>"
                + "<h2>Welcome to HR Management System!</h2>"
                + "<p>Dear " + employee.getFirstName() + " " + employee.getLastName() + ",</p>"
                + "<p>Your account has been created. Here are your login credentials:</p>"
                + "<ul>"
                + "<li><strong>Email:</strong> " + employee.getEmail() + "</li>"
                + "<li><strong>Temporary Password:</strong> " + tempPassword + "</li>"
                + "</ul>"
                + "<p>Please <a href='" + frontendUrl + "/login'>login here</a> and change your password immediately.</p>"
                + "<p>Best regards,<br>HR Team</p>"
                + "</div>";
    }

    private String buildLeaveStatusBody(Employee employee, LeaveRequest leaveRequest) {
        String statusLabel = leaveRequest.getStatus().name();
        StringBuilder sb = new StringBuilder("<div style='font-family: Arial, sans-serif;'>");
        sb.append("<h2>Leave Request ").append(statusLabel).append("</h2>");
        sb.append("<p>Dear ").append(employee.getFirstName()).append(",</p>");
        sb.append("<p>Your leave request from <strong>").append(leaveRequest.getStartDate())
                .append("</strong> to <strong>").append(leaveRequest.getEndDate())
                .append("</strong> has been <strong>").append(statusLabel).append("</strong>.</p>");
        if (leaveRequest.getRejectionReason() != null) {
            sb.append("<p>Reason: ").append(leaveRequest.getRejectionReason()).append("</p>");
        }
        sb.append("</div>");
        return sb.toString();
    }
}
