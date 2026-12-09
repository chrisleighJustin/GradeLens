import { ROLES } from "./roles";

// Single source of truth for the role-specific sidebar.
// `end: true` makes the link active only on an exact match (used for dashboards).
export const NAV_ITEMS = {
  [ROLES.ADMIN]: [
    { label: "Dashboard", to: "/admin/dashboard", icon: "home", end: true },
    { label: "Users", to: "/admin/users", icon: "users" },
    { label: "Classes", to: "/admin/classes", icon: "book" },
    { label: "Reports", to: "/admin/reports", icon: "chart" },
    { label: "Settings", to: "/admin/settings", icon: "settings" },
  ],
  [ROLES.TEACHER]: [
    { label: "Dashboard", to: "/teacher/dashboard", icon: "home", end: true },
    { label: "Rubrics", to: "/teacher/rubrics", icon: "list" },
    { label: "Assignments", to: "/teacher/assignments", icon: "file" },
    { label: "Grading", to: "/teacher/grading", icon: "check" },
    { label: "Students", to: "/teacher/students", icon: "users" },
    { label: "Grade Export", to: "/teacher/exports", icon: "download" },
    { label: "Classes", to: "/teacher/classes", icon: "book" },
  ],
  [ROLES.STUDENT]: [
    { label: "Dashboard", to: "/student/dashboard", icon: "home", end: true },
    { label: "Classes", to: "/student/classes", icon: "book" },
    { label: "Assignments", to: "/student/assignments", icon: "file" },
    { label: "My Grades", to: "/student/grades", icon: "chart" },
    { label: "Feedback", to: "/student/feedback", icon: "message" },
    { label: "Notifications", to: "/student/notifications", icon: "bell" },
  ],
};

// Every role gets this link at the bottom of the sidebar.
export const PROFILE_NAV_ITEM = {
  label: "Profile",
  to: "/profile",
  icon: "users",
};

export function findNavItem(role, pathname) {
  return (NAV_ITEMS[role] || []).find((i) => i.to === pathname);
}
