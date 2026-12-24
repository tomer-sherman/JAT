-- Job Application Tracker schema
-- Database already exists: job_application_tracker

USE job_application_tracker;

CREATE TABLE IF NOT EXISTS applications (
    id           INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    company_name VARCHAR(255)  NOT NULL,
    role         VARCHAR(255)  NOT NULL,
    location     VARCHAR(255)  NULL,
    description  TEXT          NULL,
    url          VARCHAR(2048) NULL,
    resume_path  VARCHAR(1024) NULL, -- local file path to the resume PDF (e.g. C:\Users\...\resume.pdf)
    applied_at   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    notes        TEXT          NULL,

    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
