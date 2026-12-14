import React, { useEffect, useState } from "react";
import Avatar from "../../Components/Avatar";
import { api } from "../../lib/api";

const UserSearch = ({ onPick, exclude = [] }) => {
    const [q, setQ] = useState("");
    const [results, setResults] = useState([]);

    useEffect(() => {
        let cancelled = false;
        if (q.trim().length < 2) {
            setResults([]);
            return;
        }
        // type kora thamle tarpor search (debounce)
        const timer = setTimeout(() => {
            api(`/users/search?q=${encodeURIComponent(q.trim())}`)
                .then((list) => !cancelled && setResults(list))
                .catch(() => !cancelled && setResults([]));
        }, 350);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [q]);

    return (
        <div>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="User search: naam ba puro email" className="input input-bordered w-full text-base md:input-sm md:text-sm" />
            {results
                .filter((u) => !exclude.includes(u._id))
                .map((u) => (
                    <button
                        key={u._id}
                        type="button"
                        onClick={() => {
                            onPick(u);
                            setQ("");
                        }}
                        className="flex items-center gap-2 w-full p-2 hover:bg-base-200 rounded-lg"
                    >
                        <Avatar name={u.name} src={u.photoURL} />
                        <span className="truncate min-w-0">{u.name}</span>
                    </button>
                ))}
        </div>
    );
};

export default UserSearch;
