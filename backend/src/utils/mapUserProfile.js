function mapUserProfile(userDoc) {
  return {
    id: userDoc._id.toString(),
    user_id: userDoc._id.toString(),
    name: userDoc.name || null,
    username: userDoc.username || null,
    phone: userDoc.phone || null,
    gender: userDoc.gender || null,
    avatar_url: userDoc.avatarUrl || null,
    accent_color: userDoc.accentColor || null,
    created_at: userDoc.createdAt,
    email: userDoc.email,
  };
}

module.exports = mapUserProfile;
