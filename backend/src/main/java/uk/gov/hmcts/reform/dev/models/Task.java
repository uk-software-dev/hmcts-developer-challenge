package uk.gov.hmcts.reform.dev.models;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class Task {

    private int id;
    private int caseId;
    private String title;
    private String description;
    private String statusCode;
    private String status;
    private LocalDateTime dueDate;

    public String getLocalDate() {
        if (dueDate == null) {
            return "";
        }

        return dueDate.format(DateTimeFormatter.ofPattern("dd/MM/yyyy: HH:mm"));
    }

    public Integer getDueDateDay() {
        if (dueDate == null) {
            return null;
        }

        return dueDate.getDayOfMonth();   
    }

    public Integer getDueDateMonth() {
        if (dueDate == null) {
            return null;
        }

        return dueDate.getMonthValue();   
    }

    public Integer getDueDateYear() {
        if (dueDate == null) {
            return null;
        }

        return dueDate.getYear();   
    }

    public Integer getDueDateHour() {
        if (dueDate == null) {
            return null;
        }

        return dueDate.getHour();   
    }

    public Integer getDueDateMinute() {
        if (dueDate == null) {
            return null;
        }

        return dueDate.getMinute();   
    }
}
