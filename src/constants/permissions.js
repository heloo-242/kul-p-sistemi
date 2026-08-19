export const Roles = Object.freeze({
  STUDENT: "student",
  CLUB_PRESIDENT: "club_president",
  ADVISER: "adviser",
  UNIVERSITY_ADMIN: "university_admin",
  ADMIN: "admin",
});

export const canManageClub = (access, clubId) =>
  access?.role === Roles.CLUB_PRESIDENT && access?.club?.id === clubId;
