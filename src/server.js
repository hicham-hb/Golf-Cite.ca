import { createApp } from "./app.js";
import { ENV } from "./config/env.js";

const app = await createApp();
app.listen(ENV.PORT, () => console.log(` http://localhost:${ENV.PORT}`));
