import type { Experience } from '../types/experience'

export const experience: readonly Experience[] = [
  {
    organization: 'Independent Projects',
    position: 'Student Software Developer',
    duration: '2023 — 2025',
    summary: 'Built a series of academic and independent software projects using relational databases, Java, React, Flask, and computer vision.',
    responsibilities: [
      'Designed a normalized 10-table relational schema for a donor-recipient credit system.',
      'Built a Java resume builder using OOP, MVC architecture, JDBC, and MySQL-backed persistence.',
      'Implemented a Flask-based drowsiness detection system processing live webcam input at 10 Hz.',
    ],
    achievements: [],
    certifications: [
      { title: 'HackerRank - SQL (Basic)', url: 'https://www.hackerrank.com/certificates/a02eb8de72da' },
      { title: 'Google AI Essentials (Coursera)', url: 'https://www.coursera.org/account/accomplishments/specialization/certificate/0GUKL5ZC12OO' },
      { title: 'NMIMS Tech Fiesta Hackathon 2025 - NMIMS Hyderabad', url: 'https://drive.google.com/file/d/1yeOCl5UaVuxYDFbyW7GG0OhXgHTK2v8u/view?usp=drive_link' },
      { title: 'Yugantar Inter Institution Hackathon - SVKM’s NMIMS MPSTME, Shirpur', url: 'https://drive.google.com/file/d/1MjBG6O3dlWKXOtKBN4pXJ-EnOhohlyQg/view?usp=drive_link' },
    ],
  },
]
