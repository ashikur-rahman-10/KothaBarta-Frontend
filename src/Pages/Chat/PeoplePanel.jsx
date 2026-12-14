import React, { useEffect, useState } from "react";
import { useLang } from "../../i18n/LanguageProvider";
import { useConfirm } from "../../Providers/ConfirmProvider";
import { api } from "../../lib/api";
import { useBlock } from "./blockActions";
import UserRow from "./UserRow";

// search, friend request, friend list
const PeoplePanel = ({ social, act, onStartChat }) => {
    const [q, setQ] = useState("");
    const [results, setResults] = useState([]);
    const { t } = useLang();
    const confirm = useConfirm();
    const { block } = useBlock(act);

    useEffect(() => {
        let cancelled = false;
        if (q.trim().length < 2) {
            setResults([]);
            return;
        }
        const timer = setTimeout(() => {
            api(`/users/search?q=${encodeURIComponent(q.trim())}`)
                .then((list) => !cancelled && setResults(list))
                .catch(() => !cancelled && setResults([]));
        }, 350);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
        // social bodlale button-er status-o notun kore ana hoy
    }, [q, social.friends.length, social.incoming.length, social.outgoing.length, social.blocked.length]);

    const add = (id) => act("/friends/requests", { method: "POST", body: { userId: id } });
    const accept = (id) => act(`/friends/requests/${id}/accept`, { method: "POST" });
    const drop = (id) => act(`/friends/requests/${id}`, { method: "DELETE" });
    const unfriend = async (user) => {
        if (await confirm(t("confirmUnfriend", { name: user.name }))) act(`/friends/${user._id}`, { method: "DELETE" });
    };

    const button = "btn btn-xs sm:btn-sm";

    return (
        <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-4">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchPeople")} className="input input-bordered w-full text-base md:text-sm my-2" />

            {q.trim().length >= 2 ? (
                <>
                    {!results.length && <p className="text-sm opacity-70 py-2">{t("noResults")}</p>}
                    {results.map((u) => (
                        <UserRow key={u._id} user={u}>
                            {u.status === "none" && <button type="button" onClick={() => add(u._id)} className={`${button} btn-primary`}>{t("add")}</button>}
                            {u.status === "sent" && <button type="button" onClick={() => drop(u.requestId)} className={button}>{t("cancel")}</button>}
                            {u.status === "received" && <button type="button" onClick={() => accept(u.requestId)} className={`${button} btn-primary`}>{t("accept")}</button>}
                            {u.status === "friend" && <button type="button" onClick={() => onStartChat(u._id)} className={`${button} btn-outline btn-primary`}>{t("messageAction")}</button>}
                        </UserRow>
                    ))}
                </>
            ) : (
                <>
                    {social.incoming.length > 0 && <h3 className="text-sm font-bold text-primary mt-2">{t("friendRequests")}</h3>}
                    {social.incoming.map((r) => (
                        <UserRow key={r._id} user={r.from}>
                            <button type="button" onClick={() => accept(r._id)} className={`${button} btn-primary`}>{t("accept")}</button>
                            <button type="button" onClick={() => drop(r._id)} className={button}>{t("reject")}</button>
                            <button type="button" onClick={() => block(r.from)} className={`${button} btn-ghost text-error`}>{t("block")}</button>
                        </UserRow>
                    ))}
                    {social.outgoing.length > 0 && <h3 className="text-sm font-bold opacity-70 mt-3">{t("sentRequests")}</h3>}
                    {social.outgoing.map((r) => (
                        <UserRow key={r._id} user={r.to}>
                            <button type="button" onClick={() => drop(r._id)} className={button}>{t("cancel")}</button>
                        </UserRow>
                    ))}
                    <h3 className="text-sm font-bold opacity-70 mt-3">{t("friends")}</h3>
                    {!social.friends.length && <p className="text-sm opacity-70 py-2">{t("noFriends")}</p>}
                    {social.friends
                        .filter((u) => !social.blocked.some((b) => b._id === u._id))
                        .map((u) => (
                        <UserRow key={u._id} user={u}>
                            <button type="button" onClick={() => onStartChat(u._id)} className={`${button} btn-primary`}>{t("messageAction")}</button>
                            <button type="button" onClick={() => unfriend(u)} className={`${button} btn-ghost text-error`}>{t("unfriend")}</button>
                        </UserRow>
                    ))}
                </>
            )}
        </div>
    );
};

export default PeoplePanel;
