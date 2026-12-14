import React from "react";

const Avatar = ({ name = "?", src, online, size = "w-11 h-11" }) => (
    <div className="relative shrink-0">
        {src ? (
            <img src={src} alt="" referrerPolicy="no-referrer" className={`${size} rounded-full object-cover`} />
        ) : (
            <div className={`${size} rounded-full bg-primary text-primary-content font-bold flex items-center justify-center`}>
                {[...name][0]?.toUpperCase()}
            </div>
        )}
        {online && <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-primary ring-2 ring-base-100"></span>}
    </div>
);

export default Avatar;
