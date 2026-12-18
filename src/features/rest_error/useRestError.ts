import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import RestError from "../../entities/_rest/model/RestError";
import { AppContext } from "../app_context/AppContext";
import GlobalState from "../global_state/GlobalState";
import { ModalIcon } from "../modal/ModalIcon";

function messageOf(err: unknown): string {
    switch(err instanceof RestError ? err.code : -1) {
        case 0:   return "Сервер недоступний, перевірте з'єднання";
        case 400: return "Некоректний запит, перевірте посилання";
        case 401: return "Авторизована сесія добігла кінця, увійдіть знову";
        case 403: return "Немає доступу до цих даних";
        case 404: return "Дані не знайдено";
        default:  return "Виникла помилка, повторіть спробу пізніше";
    }
}

// Єдина реакція на помилки RestResponse: показує модальне вікно, а при 401
// ще й завершує сесію. Повертає текст помилки для відображення на сторінці
export default function useRestError(title: string) {
    const {setUser, showModal} = useContext(AppContext);
    const navigate = useNavigate();

    return (err: unknown): string => {
        console.error(title, err);
        const message = messageOf(err);
        const isSessionExpired = err instanceof RestError && err.code === 401;
        if(isSessionExpired) {
            window.localStorage.removeItem("user-231");
            GlobalState.token = null;
            setUser(null);
        }
        showModal({
            title,
            message,
            icon: ModalIcon.warning,
            buttons: isSessionExpired
                ? [{title: "Увійти", callback: () => navigate("/auth")}]
                : [{title: "Закрити"}],
        });
        return message;
    };
}
