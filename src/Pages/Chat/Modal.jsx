import React, { useEffect } from "react";
import { useLang } from "../../i18n/LanguageProvider";
import Icon from "../../Components/Icon";

const Modal = ({ title, onClose, children }) => {
    const { t } = useLang();

    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    return (
        <div className="modal modal-open modal-bottom sm:modal-middle" role="dialog" aria-modal="true">
            <div className="modal-box space-y-3 max-h-[85dvh] overflow-y-auto">
                <div className="flex justify-between items-center gap-2">
                    <h3 className="font-bold text-lg truncate">{title}</h3>
                    <button type="button" onClick={onClose} className="btn btn-sm btn-circle btn-ghost" aria-label={t("close")}>
                        <Icon name="close" />
                    </button>
                </div>
                {children}
            </div>
            <button type="button" className="modal-backdrop" onClick={onClose} aria-label={t("close")}></button>
        </div>
    );
};

export default Modal;
