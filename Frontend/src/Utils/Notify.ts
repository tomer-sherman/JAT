import { isAxiosError } from "axios";
import iziToast from "izitoast";
import "izitoast/dist/css/iziToast.min.css";

class Notify {

    public error(title: string, err: unknown): void {
        iziToast.error({ title, message: this.getMessage(err), position: "topLeft" });
    }

    // Prefer the backend's own message, e.g. { message: "Application 7 not found." }
    private getMessage(err: unknown): string {
        if (isAxiosError(err)) return err.response?.data?.message || err.message;
        return err instanceof Error ? err.message : "Unknown error.";
    }
}

export const notify = new Notify();
