export const ROLES = {
  ADMIN: "ADMIN",
  TEACHER: "TEACHER",
  STUDENT: "STUDENT",
};

const HOME_BY_ROLE = {
  [ROLES.ADMIN]: "/admin/dashboard",
  [ROLES.TEACHER]: "/teacher/dashboard",
  [ROLES.STUDENT]: "/student/dashboard",
};

export function homePathFor(role) {
  return HOME_BY_ROLE[role?.toUpperCase()] ?? null;
}
