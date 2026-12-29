import type { SkillCategory } from '../types/skill'

export const skills: readonly SkillCategory[] = [
  {
    name: 'Programming',
    description: 'Core languages used to solve problems and build applications.',
    technologies: ['Java (Core)', 'Python', 'JavaScript'],
  },
  {
    name: 'Frontend',
    description: 'Tools for creating responsive, approachable user interfaces.',
    technologies: ['HTML', 'CSS', 'React'],
  },
  {
    name: 'Backend',
    description: 'Foundations for application logic and connected services.',
    technologies: ['REST APIs', 'OOPs', 'JDBC', 'DBMS'],
  },
  {
    name: 'Database',
    description: 'Technologies for structuring and working with application data.',
    technologies: ['SQL', 'MySQL', 'MS-SQL', 'Relational Data Modelling'],
  },
  {
    name: 'Tools',
    description: 'Everyday tools that support a steady development workflow.',
    technologies: ['IntelliJ IDEA', 'VS Code', 'Google Colab', 'MySQL Workbench', 'Git', 'GitHub'],
  },
  {
    name: 'CS Fundamentals',
    description: 'Computer Science foundations used to understand and structure software systems.',
    technologies: [
      'OOPs (Java)',
      'Data Structures & Algorithms',
      'DBMS',
      'Computer Networks',
      'Operating Systems',
      'SDLC',
      'ML Fundamentals',
    ],
  },
]
