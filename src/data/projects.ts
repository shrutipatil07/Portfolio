import type { Project } from '../types/project'

// Project images currently use temporary Unsplash photography until real project screenshots are provided.
export const projects: readonly Project[] = [
  {
    id: 'blood-bank-management-system',
    title: 'Blood Bank Management System',
    category: 'Database system · 2023',
    description:
      'A donor-recipient credit system built around a normalized 10-table relational schema, SQL joins and aggregations, and rule-based transactional workflows.',
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'Structured planning notes and documents representing database schema modelling',
    technologies: ['SQL', 'DBMS', 'Relational Data Modelling'],
    githubUrl: 'https://github.com/shrutipatil07/Blood-Bank-Management-System',
    featured: true,
  },
  {
    id: 'resume-builder-in-java',
    title: 'Resume Builder Web Application',
    category: 'Web application · 2024',
    description:
      'A modular React and Java application using OOP, MVC architecture, JDBC/MySQL persistence, reusable validation components, and dynamic PDF rendering across three resume formats.',
    image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Open notebook and pen on a wooden desk representing document layout design',
    technologies: ['Java', 'React', 'JDBC', 'MySQL', 'OOPs'],
    githubUrl: 'https://github.com/shrutipatil07/ResumeBuilderInJava',
  },
  {
    id: 'driver-drowsiness-detection-system',
    title: 'Driver Drowsiness Detection System',
    category: 'Computer vision web application · 2025',
    description:
      'A real-time computer vision system built with Flask that processes live webcam input at 10 Hz, computes EAR/MAR metrics, and applies adaptive per-user calibration.',
    image: 'https://images.unsplash.com/photo-1526243741027-444d633d7365?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Minimal desk workspace with a laptop representing web application development',
    technologies: ['Python', 'Flask', 'Computer Vision', 'ML Fundamentals'],
    githubUrl: 'https://github.com/shrutipatil07/Driver-Drowsiness-Detection-System',
  },
]
