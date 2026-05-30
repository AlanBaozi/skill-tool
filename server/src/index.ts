import express from "express";
import cors from "cors";
import routes from "./routes.js";
import { PORT } from "./config.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use("/api", routes);

app.listen(PORT, () => {
  console.log(`Skill Tool API running on http://localhost:${PORT}`);
});
