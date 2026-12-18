import type IRestStatus from "./IRestStatus";

// Помилка обміну з бекендом. Містить статус з RestResponse,
// або code = 0, якщо відповідь не одержано взагалі
export default class RestError extends Error {
    readonly code: number;
    readonly data: unknown;

    constructor(status: Pick<IRestStatus, "code" | "message">, data: unknown = null) {
        super(status.message);
        this.name = "RestError";
        this.code = status.code;
        this.data = data;
    }
}
