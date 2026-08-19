function buildAccess(account, club, isClubMember) {
  return {
    role: account.role,
    isClubMember,
    profile: {
      id: account.id,
      firstName: account.first_name,
      lastName: account.last_name,
      email: account.email,
      school: account.school,
      department: account.department,
      phone: account.phone,
      ...(account.avatar_url
        ? { avatarUrl: account.avatar_url }
        : {}),
    },
    club,
  };
}


function buildSessionPayload(account, club, isClubMember, token) {
  return {
    token,

    account: {
      id: account.id,
      role: account.role,
      firstName: account.first_name,
      lastName: account.last_name,
      email: account.email,
      school: account.school,
      department: account.department,
      phone: account.phone,
      ...(account.avatar_url
        ? { avatarUrl: account.avatar_url }
        : {}),
    },

    club,
    isClubMember,

    access: buildAccess(
      account,
      club,
      isClubMember
    ),
  };
}


module.exports = {
  buildAccess,
  buildSessionPayload,
};