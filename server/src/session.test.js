const test = require("node:test");
const assert = require("node:assert/strict");

const { buildAccess, buildSessionPayload } = require("./session");

test("builds a session payload with account and club data", () => {
  const payload = buildSessionPayload(
    { id: 7, first_name: "Ada", last_name: "Lovelace", email: "ada@example.com", school: "Clubify University", phone: "5052107664", role: "club_president" },
    { id: 3, name: "Robotics Club" },
    true,
    "token-123"
  );

  assert.deepEqual(payload, {
    token: "token-123",
    account: {
      id: 7,
      role: "club_president",
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      school: "Clubify University",
      phone: "5052107664",
    },
    club: { id: 3, name: "Robotics Club" },
    isClubMember: true,
    access: {
      role: "club_president",
      isClubMember: true,
      profile: {
        id: 7,
        firstName: "Ada",
        lastName: "Lovelace",
        email: "ada@example.com",
        school: "Clubify University",
        phone: "5052107664",
      },
      club: { id: 3, name: "Robotics Club" },
    },
  });
});

test("marks a student without an active membership as a non-member", () => {
  const access = buildAccess(
    { id: 8, first_name: "Lin", last_name: "Chen", email: "lin@example.com", school: "Clubify University", phone: "5551234567", role: "student" },
    null,
    false
  );

  assert.equal(access.role, "student");
  assert.equal(access.isClubMember, false);
  assert.equal(access.club, null);
});
