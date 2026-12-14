import React, { createContext, useCallback, useContext, useState } from "react";
import { useLang } from "../i18n/LanguageProvider";

const ConfirmContext = createContext(null);

// browser-er window.confirm-er button bodlano jay na, tai nijer dialog
export const useConfirm = () => useContext(ConfirmContext);

const ConfirmProvider = ({ children }) => {
    const { t } = useLang();
    const [request, setRequest] = useState(null);
    const confirm = useCallback((text) => new Promise((resolve) => setRequest({ text, resolve })), []);

    const answer = (ok) => {
        request.resolve(ok);
        setRequest(null);
    };

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}
            {request && (
                <div className="modal modal-open z-[1001]" role="alertdialog" aria-modal="true">
                    <div className="modal-box max-w-sm">
                        <p>{request.text}</p>
                        <div className="modal-action">
                            <button type="button" onClick={() => answer(false)} className="btn btn-sm">{t("cancel")}</button>
                            <button type="button" autoFocus onClick={() => answer(true)} className="btn btn-sm btn-primary">{t("yes")}</button>
                        </div>
                    </div>
                </div>
            )}
        </ConfirmContext.Provider>
    );
};

export default ConfirmProvider;
