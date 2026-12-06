import cron from "node-cron";
import { processDailyAbsence } from "./processDailyAbsence.js";
import { processDailyLeaves } from "./processDailyLeaves.js";

cron.schedule(
  "0 19 * * *",
  async () => {
    console.log("Starting daily attendance processing...");

    try {
      console.log("Running leave job...");
      await processDailyLeaves();

      console.log("Leave job finished. Running absence job...");
      await processDailyAbsence();

      console.log("Daily attendance processing completed.");
    } catch (error) {
      console.error("Daily attendance processing failed:", error);
    }
  },
  {
    timezone: "Asia/Kolkata",
  },
);
