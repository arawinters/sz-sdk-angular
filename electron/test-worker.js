const { app } = require("electron");
const { Worker } = require("node:worker_threads");
const path = require("node:path");
const { execSync } = require("node:child_process");
const fs = require("node:fs");

const dbPath = "/tmp/senzing-elec-test.db";
if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
execSync(`sqlite3 ${dbPath} < /opt/senzing/er/resources/schema/szcore-schema-sqlite-create.sql`);

app.whenReady().then(() => {
  const workerPath = path.join(__dirname, "../node_modules/@senzing/electron/dist/main/worker.js");
  console.log("Worker path:", workerPath);
  console.log("Worker exists:", fs.existsSync(workerPath));

  const w = new Worker(workerPath);
  w.on("message", (msg) => {
    console.log("MSG:", JSON.stringify(msg).slice(0, 500));
    if (msg.id === "__ready__") {
      const settings = JSON.stringify({
        PIPELINE: { CONFIGPATH: "/opt/senzing/er/resources/templates", RESOURCEPATH: "/opt/senzing/er/resources", SUPPORTPATH: "/opt/senzing/data" },
        SQL: { CONNECTION: `sqlite3://na:na@${dbPath}` },
      });
      w.postMessage({ id: "init", service: "lifecycle", method: "initialize", args: [settings] });
    }
    if (msg.id === "init") {
      console.log("Init result:", msg.success ? "OK" : msg.error?.message);
      w.postMessage({ id: "destroy", service: "lifecycle", method: "destroy", args: [] });
    }
    if (msg.id === "destroy") {
      w.terminate();
      fs.unlinkSync(dbPath);
      app.quit();
    }
  });
  w.on("error", (e) => { console.log("WORKER ERROR:", e); app.quit(); });
});
