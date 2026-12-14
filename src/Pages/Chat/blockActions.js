import { useLang } from "../../i18n/LanguageProvider";
import { useConfirm } from "../../Providers/ConfirmProvider";

export function useBlock(act) {
    const confirm = useConfirm();
    const { t } = useLang();

    return {
        block: async (user) => {
            if (await confirm(t("confirmBlock", { name: user.nickname || user.name }))) {
                act(`/blocks/${user._id}`, { method: "POST" });
            }
        },
        unblock: (user) => act(`/blocks/${user._id}`, { method: "DELETE" }),
    };
}
