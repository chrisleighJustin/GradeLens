// TEMPORARY dashboard data. Swap each export for an API call later.

export const studentData = {
  stats: [
    {
      label: "Overall average",
      value: "88.4%",
      hint: "Across 6 graded items",
      tone: "accent",
    },
    { label: "Graded", value: "6", hint: "Grades released" },
    { label: "Pending", value: "3", hint: "Not yet submitted", tone: "warn" },
    { label: "Next deadline", value: "Nov 8", hint: "Database ER Diagram" },
  ],
  deadlines: [
    {
      id: 1,
      title: "Database ER Diagram",
      course: "CS 201 · Databases",
      due: "Nov 8",
      daysLeft: 3,
    },
    {
      id: 2,
      title: "React Component Lab",
      course: "CS 230 · Web Dev",
      due: "Nov 12",
      daysLeft: 7,
    },
    {
      id: 3,
      title: "Algorithm Analysis Essay",
      course: "CS 210 · Algorithms",
      due: "Nov 15",
      daysLeft: 10,
    },
  ],
  recentGrades: [
    { id: 1, title: "SQL Joins Quiz", course: "CS 201", score: 46, max: 50 },
    {
      id: 2,
      title: "Sorting Algorithms Report",
      course: "CS 210",
      score: 41,
      max: 50,
    },
    { id: 3, title: "Intro to Hooks", course: "CS 230", score: 92, max: 100 },
    {
      id: 4,
      title: "Normalization Worksheet",
      course: "CS 201",
      score: 34,
      max: 40,
    },
  ],
  feedback: [
    {
      id: 1,
      title: "Sorting Algorithms Report",
      criterion: "Analysis depth",
      comment:
        "Good comparison of runtimes. Add a short note on space complexity next time.",
      by: "Prof. Santos",
    },
    {
      id: 2,
      title: "Intro to Hooks",
      criterion: "Code quality",
      comment:
        "Clean and readable. Consider extracting the repeated fetch logic into a custom hook.",
      by: "Prof. Lim",
    },
  ],
};

export const teacherData = {
  stats: [
    {
      label: "Class average",
      value: "81.7%",
      hint: "+2.3% vs last term",
      tone: "accent",
    },
    {
      label: "To grade",
      value: "24",
      hint: "Submissions waiting",
      tone: "warn",
    },
    { label: "Active assignments", value: "5", hint: "Across 3 classes" },
    { label: "Students", value: "112", hint: "Enrolled" },
  ],
  classAverages: [
    { label: "CS 201 · Databases", value: 84 },
    { label: "CS 210 · Algorithms", value: 76 },
    { label: "CS 230 · Web Dev", value: 85 },
  ],
  gradingQueue: [
    {
      id: 1,
      title: "Database ER Diagram",
      course: "CS 201",
      pending: 12,
      due: "Nov 8",
    },
    {
      id: 2,
      title: "React Component Lab",
      course: "CS 230",
      pending: 8,
      due: "Nov 12",
    },
    {
      id: 3,
      title: "Algorithm Analysis Essay",
      course: "CS 210",
      pending: 4,
      due: "Nov 15",
    },
  ],
  atRisk: [
    { id: 1, name: "Jamie Dela Cruz", course: "CS 210", average: 58 },
    { id: 2, name: "Paolo Ramos", course: "CS 201", average: 61 },
    { id: 3, name: "Kaye Villanueva", course: "CS 210", average: 64 },
  ],
};

export const adminData = {
  stats: [
    {
      label: "Total users",
      value: "1,284",
      hint: "+36 this month",
      tone: "accent",
    },
    { label: "Teachers", value: "48", hint: "Active accounts" },
    { label: "Students", value: "1,230", hint: "Active accounts" },
    {
      label: "Open assignments",
      value: "67",
      hint: "System-wide",
      tone: "warn",
    },
  ],
  usersByRole: [
    { label: "Students", value: 1230 },
    { label: "Teachers", value: 48 },
    { label: "Admins", value: 6 },
  ],
  recentUsers: [
    {
      id: 1,
      name: "Carla Mendoza",
      email: "carla.mendoza@school.edu",
      role: "STUDENT",
      joined: "Nov 4",
    },
    {
      id: 2,
      name: "Dr. Ben Ortiz",
      email: "ben.ortiz@school.edu",
      role: "TEACHER",
      joined: "Nov 3",
    },
    {
      id: 3,
      name: "Mika Tan",
      email: "mika.tan@school.edu",
      role: "STUDENT",
      joined: "Nov 3",
    },
    {
      id: 4,
      name: "Rico Flores",
      email: "rico.flores@school.edu",
      role: "STUDENT",
      joined: "Nov 1",
    },
  ],
  health: [
    { label: "API", status: "Operational" },
    { label: "Database", status: "Operational" },
    { label: "AI suggestions", status: "Disabled" },
  ],
};
