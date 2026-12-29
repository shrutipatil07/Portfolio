import type { Project } from '../types/project'

// Reference snapshot aligned with supabase/seed.sql (live pages fetch from Supabase).
export const projects: readonly Project[] = [
  {
    id: 'blood-bank-management-system',
    title: 'Blood Bank Management System',
    category: 'Database System · 2023',
    description:
      'Designed a normalized 10-table relational schema modelling a donor-recipient credit system with foreign-key constraints for referential integrity. Developed SQL joins and aggregations to calculate credits and support rule-based blood requests and withdrawal tracking, verified with 15 seeded records.',
    image:
      'https://cmrpyhgffcypqsweeznn.supabase.co/storage/v1/object/public/project-images/bbm.jpeg',
    imageAlt: 'Blood Bank Management System relational database project',
    technologies: ['SQL', 'DBMS', 'Relational Data Modelling'],
    githubUrl: 'https://github.com/shrutipatil07/Blood-Bank-Management-System',
    featured: true,
  },
  {
    id: 'resume-builder-in-java',
    title: 'Resume Builder Web Application',
    category: 'Web Application · 2024',
    description:
      'Architected a React and Java application using OOP and MVC principles to separate validation, rendering, and persistence. Implemented JDBC/MySQL-backed persistence for profile management and version tracking with foreign-key relationships, plus reusable validation components and dynamic PDF generation across 3 resume formats.',
    image:
      'https://cmrpyhgffcypqsweeznn.supabase.co/storage/v1/object/public/project-images/resumeBuilder.png',
    imageAlt: 'Resume Builder Web Application built with React and Java',
    technologies: ['Java', 'React', 'JDBC', 'MySQL', 'OOPs'],
    githubUrl: 'https://github.com/shrutipatil07/ResumeBuilderInJava',
    featured: true,
  },
  {
    id: 'driver-drowsiness-detection-system',
    title: 'Driver Drowsiness Detection Web Application',
    category: 'Computer Vision Web Application · 2025',
    description:
      'Developed a real-time Flask web application processing live webcam input at 10 Hz and computing EAR/MAR metrics from facial landmarks to detect fatigue. Implemented adaptive per-user calibration (500-frame baseline) and persistent multi-profile state management.',
    image:
      'https://cmrpyhgffcypqsweeznn.supabase.co/storage/v1/object/public/project-images/DriverDrowsinessDetection.jpg',
    imageAlt: 'Driver Drowsiness Detection real-time Flask web application',
    technologies: ['Python', 'Flask', 'Computer Vision', 'ML Basics'],
    githubUrl: 'https://github.com/shrutipatil07/Driver-Drowsiness-Detection-System',
    featured: true,
  },
]
