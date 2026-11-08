// TEMPORARY mock users. Replace with the user returned by the real /auth/login.
export const mockStudent = {
  id: 1,
  firstName: "Oscar",
  lastName: "Cavan",
  email: "oscarthegoat",
  role: "STUDENT",
  studentId: "2023-00001",
  department: "College of Computer Studies",
};

export const mockTeacher = {
  id: 2,
  firstName: "Maria",
  lastName: "Santos",
  email: "teacher.santos",
  role: "TEACHER",
  employeeId: "T-2019-0042",
  department: "College of Computer Studies",
};

export const mockAdmin = {
  id: 3,
  firstName: "Alex",
  lastName: "Reyes",
  email: "admin.reyes",
  role: "ADMIN",
  employeeId: "A-2018-0001",
  department: "Office of the Registrar",
};

export const mockUsersByRole = {
  STUDENT: mockStudent,
  TEACHER: mockTeacher,
  ADMIN: mockAdmin,
};

export default mockStudent;
