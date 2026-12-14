import React from "react";
import Modal from "./Modal";

// menu: mobile-e niche theke, desktop-e majhkhane
const ActionList = ({ title, actions, onClose }) => (
    <Modal title={title} onClose={onClose}>
        <ul className="menu p-0">
            {actions.filter(Boolean).map((a) => (
                <li key={a.label}>
                    <button
                        type="button"
                        className={a.danger ? "text-error" : ""}
                        onClick={() => {
                            onClose();
                            a.run();
                        }}
                    >
                        {a.label}
                    </button>
                </li>
            ))}
        </ul>
    </Modal>
);

export default ActionList;
