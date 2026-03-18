/**
 * Electron main process.
 *
 * Sets up the @senzing/electron IPC bridge, initializes the SDK,
 * loads the truthset, and serves the Angular demo app.
 */
const { app, BrowserWindow } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const { execSync } = require("node:child_process");
const { SzElectronMain } = require("@senzing/electron");
const { addDataSource } = require("@senzing/configtool");

// Platform detection
const isMac = process.platform === "darwin";
const senzingBase = isMac
  ? "/opt/homebrew/opt/senzing/runtime/er"
  : "/opt/senzing/er";
const supportPath = isMac
  ? "/opt/homebrew/opt/senzing/runtime/data"
  : "/opt/senzing/data";

const dbPath = "/tmp/senzing-electron-demo.db";
const schemaPath = `${senzingBase}/resources/schema/szcore-schema-sqlite-create.sql`;

const settings = JSON.stringify({
  PIPELINE: {
    CONFIGPATH: `${senzingBase}/resources/templates`,
    RESOURCEPATH: `${senzingBase}/resources`,
    SUPPORTPATH: supportPath,
  },
  SQL: {
    CONNECTION: `sqlite3://na:na@${dbPath}`,
  },
});

const TRUTHSET_BASE_URL =
  "https://raw.githubusercontent.com/Senzing/code-snippets-v4/main/resources/data/truthset";
const JSONL_FILES = ["customers.jsonl", "watchlist.jsonl", "reference.jsonl"];

const sz = new SzElectronMain();

async function loadTruthset() {
  let total = 0;
  for (const file of JSONL_FILES) {
    const url = `${TRUTHSET_BASE_URL}/${file}`;
    console.log(`Fetching ${url}...`);
    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`Failed to fetch ${file}: ${response.statusText}`);
      continue;
    }
    const content = await response.text();
    const lines = content.trim().split("\n").filter(Boolean);
    for (const line of lines) {
      const record = JSON.parse(line);
      await sz.call("engine", "addRecord", {
        dataSourceCode: record.DATA_SOURCE,
        recordId: record.RECORD_ID,
        recordDefinition: line,
      });
      total++;
    }
    console.log(`  Loaded ${lines.length} records from ${file}`);
  }
  console.log(`Loaded ${total} truthset records total.`);
}

async function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  const indexPath = path.join(__dirname, "../dist/demo/browser/index.html");
  await win.loadFile(indexPath);
  // Uncomment to debug renderer issues:
  // win.webContents.openDevTools();

  return win;
}

app.whenReady().then(async () => {
  try {
    // Initialize the SQLite database
    if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
    execSync(`sqlite3 ${dbPath} < ${schemaPath}`);

    // Register IPC handlers
    sz.setup();

    // Initialize the SDK
    console.log("Settings:", settings);
    await sz.initialize(settings);
    console.log("Senzing SDK initialized.");

    // Configure data sources
    let configJson = await sz.call("configManager", "createConfig");
    configJson = addDataSource(configJson, { code: "CUSTOMERS" });
    configJson = addDataSource(configJson, { code: "WATCHLIST" });
    configJson = addDataSource(configJson, { code: "REFERENCE" });
    const configId = await sz.call("configManager", "setDefaultConfig", {
      configDefinition: configJson,
      configComment: "Electron demo config with truthset data sources",
    });
    await sz.call("lifecycle", "reinitialize", { configId });
    console.log("Data sources configured.");

    // Load truthset
    await loadTruthset();

    // Open window
    await createWindow();

    app.on("activate", async () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        await createWindow();
      }
    });
  } catch (err) {
    console.error("Startup failed:", err);
    app.quit();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", async () => {
  await sz.teardown();
  if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
});
