import { treaty } from "@elysiajs/eden";
import type { App } from "../../../api/main";

export const api = treaty<App>("http://localhost:8000");
