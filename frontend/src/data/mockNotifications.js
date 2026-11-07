export const mockNotifications = [
  {
    id: 1,
    recipientRole: "STUDENT",
    type: "ASSIGNMENT",
    title: "New Assignment",
    message: "Your teacher posted a new Mathematics assignment.",
    createdAt: new Date().toISOString(),
    read: false,
    link: "/student"
  },
  {
    id: 2,
    recipientRole: "STUDENT",
    type: "DEADLINE",
    title: "Upcoming Deadline",
    message: "Your Mathematics assignment is due tomorrow.",
    createdAt: new Date().toISOString(),
    read: false,
    link: "/student"
  },
  {
    id: 3,
    recipientRole: "STUDENT",
    type: "GRADE",
    title: "Grade Released",
    message: "Your grade for Mathematics Quiz 1 is available.",
    createdAt: new Date().toISOString(),
    read: true,
    link: "/student"
  }
];