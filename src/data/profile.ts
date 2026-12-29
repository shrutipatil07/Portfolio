import type { Profile } from '../types/profile'

export const aboutProfile: Profile = {
  name: 'Shruti Rohit Patil',
  role: 'Computer Engineering undergraduate',
  introduction:
    'Computer Engineering undergraduate with strong Java and DBMS fundamentals, seeking Software Engineer roles. Comfortable across the stack, from relational schema design to full application delivery.',
  story:
    'My project work connects database design, object-oriented application development, and practical software delivery — from normalized relational schemas to web applications backed by persistent data.',
  profileImage:
    'https://cmrpyhgffcypqsweeznn.supabase.co/storage/v1/object/public/profile-images/shruti-patil%281%29.jpg',
  resumeUrl:
    'https://cmrpyhgffcypqsweeznn.supabase.co/storage/v1/object/public/resume/Shruti_Patil_Resume_RegularFormat%20%282%29.pdf',
  interests: [
    'Software engineering',
    'Relational database design',
    'Full application delivery',
    'Object-oriented programming',
    'Web application development',
  ],
  developmentJourney: [
    'Designed normalized relational schemas and SQL queries for a donor-recipient credit system.',
    'Built a Java and React resume builder with MVC architecture, JDBC persistence, and PDF generation.',
    'Created a real-time driver drowsiness detection system with computer vision and Flask.',
  ],
  objectives: [
    'Seek Software Engineer roles that apply strong Java and DBMS fundamentals.',
    'Contribute across the stack, from relational schema design to full application delivery.',
  ],
  socialLinks: [
    {
      label: 'GitHub',
      href: 'https://github.com/shrutipatil07',
      platform: 'github',
    },
    {
      label: 'LinkedIn',
      href: 'https://linkedin.com/in/shruti-patil2207',
      platform: 'linkedin',
    },
  ],
}
