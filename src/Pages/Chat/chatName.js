// one-to-one chat-e onno jon-er naam/photo, group-e group name
export const chatInfo = (conv, myId) => {
    if (conv.isGroup) return { name: conv.name };
    const other = conv.members.find((m) => m._id !== myId);
    return { name: other?.name || "Unknown", photo: other?.photoURL };
};
