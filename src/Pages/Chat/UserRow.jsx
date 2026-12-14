import React from "react";
import Avatar from "../../Components/Avatar";

const UserRow = ({ user, children }) => (
    <div className="flex items-center gap-3 py-2">
        <Avatar name={user.name} src={user.photoURL} />
        <div className="flex-1 min-w-0">
            <p className="font-semibold truncate">{user.name}</p>
            <p className="text-xs opacity-70 truncate">@{user.username}</p>
        </div>
        <div className="flex gap-1 shrink-0">{children}</div>
    </div>
);

export default UserRow;
