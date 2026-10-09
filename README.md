# GradeLens
GradeLens is a web-based grading and feedback system built with React, Spring Boot, and a relational database. It helps teachers manage rubrics, grade student submissions, and provide feedback while allowing students to track their scores and progress. Optional AI features assist with feedback and scoring suggestions.

# GradeLens

## Summary

GradeLens is a grading and feedback system that helps teachers grade student work using rubrics. Teachers set the criteria, points, and comments for each part of the work. The system calculates the scores automatically and shows students their score breakdown and feedback.

## Problem

- Teachers need to save time when grading student work.
- Students need to understand how they can improve.

GradeLens uses rubric-based grading, automatic score calculation, and clear feedback to address both.

## Users

- **Admins**
- **Teachers**
- **Students**

Each role has its own account.

## Features

- **Account Management:** Separate accounts for Admins, Teachers, and Students.
- **Rubric Management:** Teachers can create rubrics with specific criteria and point values.
- **Assignment Management:** Teachers can create assignments and apply rubrics to student work.
- **Rubric Reuse:** Teachers can reuse existing rubrics for new assignments.
- **Student Submission:** Students can submit their work through the system.
- **Criterion-Based Grading:** Teachers can score each rubric criterion and add comments for individual criteria.
- **Automatic Score Calculation:** Total scores are calculated automatically from the criterion scores.
- **Grade & Feedback Viewing:** Students can view their total grades, score breakdowns, and teacher feedback.
- **Notifications:** Sent for new assignments, upcoming deadlines, and released grades.
- **Teacher Dashboard:** Shows class averages and student progress information.
- **Grade Export:** Teachers can export grades as CSV files for record keeping.

## Stack

- **Frontend:** React.js
- **Backend:** Spring Boot
- **Database:** Relational SQL database
- **Data access:** Spring Data JPA / Hibernate

## Team

**Group name:** Sukadi Boys

- Antonio Jan O. Cabuenas
- Justin Chrisleigh M. Alqueza
- Vince Cyrus N. Roma
- Mark Laurence L. Agad

## Setup Steps

1. Clone the repository.
   ```bash
   git clone <repository-url>
   cd <project-folder>
   ```
2. Set up the database and add its connection details to the backend configuration.
3. Run the Spring Boot backend.
4. Install the frontend dependencies.
   ```bash
   npm install
   ```
5. Start the React frontend.
   ```bash
   npm start
   ```
6. Open the app in your browser.



Task Board Link:
