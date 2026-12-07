export const roles = [
  {
    contactUrl: 'https://www.facebook.com/share/1MRxiVVRKw/',
    id: 'role-mercury', start: 2024, end: 2025, category: 'Classroom',
    chartTitle: 'Teaching Assistant', chartOrganisation: 'Mercury Private School',
    title: 'Teaching Assistant',
    organisation: 'Mercury Private School · Teaching Support Experience',
    overview: 'Worked alongside another teacher, supporting classroom activities and contributing to students’ learning experiences.',
    duties: [
      'Assisted the lead teacher in facilitating daily classroom learning and collaborative tasks.',
      'Provided one-to-one guidance to learners needing extra help and understanding lesson content.',
      'Encouraged active participation while maintaining a positive, organised, and supportive classroom.',
    ],
    competencies: ['Classroom Support', 'Student Engagement', 'Teacher Collaboration', 'Learner Assistance'],
  },
  {
    letter: ['/recommendations/we-educate-page-1.webp', '/recommendations/we-educate-page-2.webp'],
    contactUrl: 'https://www.facebook.com/share/194DkD2UwG/',
    id: 'role-we-educate', start: 2024, end: 2026, category: 'Coordination',
    chartTitle: 'Academic Coordinator', chartOrganisation: 'WE Educate',
    title: 'Part-Time Academic Coordinator',
    organisation: 'WE Educate English Language Center',
    overview: 'Contributed to academic operations and educational programme coordination, supporting effective teaching delivery and a positive learning environment.',
    duties: [
      'Supported the planning, organisation and coordination of academic programmes and daily educational activities.',
      'Facilitated communication and coordination among teaching staff to support effective lesson delivery.',
      'Supported student learning experiences and helped maintain a learner-centred academic environment.',
      'Assisted with academic scheduling, documentation and day-to-day administrative operations.',
      'Contributed to maintaining organised academic processes and supporting the smooth operation of educational programmes.',
    ],
    competencies: ['Academic Coordination', 'Teacher Support', 'Student Engagement', 'Administrative Management', 'Organisation'],
  },
  {
    id: 'role-private-tutoring', start: 2017, end: 2023, category: 'One-to-one',
    chartTitle: 'Private English Tutor', chartOrganisation: 'Freelance · one-to-one',
    title: 'Freelance Private English Tutor',
    organisation: 'One-to-One English Language Instruction',
    overview: 'Provided personalised English language tutoring, supporting individual learners in developing their English language skills according to their learning needs and proficiency levels.',
    duties: [
      'Planned and delivered individualised grammar, vocabulary, and skills lessons with supplementary practice materials.',
      'Adapted explanations and methods to address each learner’s proficiency level and learning difficulties.',
      'Monitored progress with constructive feedback to build confidence and independent learning habits.',
    ],
    competencies: ['Individualised Instruction', 'Lesson Planning', 'Differentiated Learning', 'Progress Monitoring', 'Learner Motivation'],
  },
  {
    letter: ['/recommendations/thukha-charity-school.webp'],
    contactUrl: 'https://www.facebook.com/share/1A8XfXWnWg/',
    id: 'role-volunteer', start: 2018, end: 2020, category: 'Community',
    chartTitle: 'Volunteer English Teacher', chartOrganisation: 'F.F.S.S., Yangon',
    title: 'Volunteer English Teacher',
    organisation: 'Free Funeral Service Society (F.F.S.S.), Yangon ',
    overview: 'Contributed to educational activities as a volunteer English teacher, demonstrating a commitment to community engagement and providing learning support.',
    duties: [
      'Explained foundational English concepts using clear, accessible approaches for community learners.',
      'Supported classroom activities to strengthen students’ understanding and active participation.',
      'Helped foster a welcoming, encouraging learning environment.',
    ],
    competencies: ['Community Engagement', 'Educational Support', 'Communication', 'Patience', 'Social Responsibility'],
  },
]

export const orderedRoles = [...roles].sort((a, b) => a.start - b.start || a.end - b.end)
