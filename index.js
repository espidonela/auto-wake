const axios = require("axios");
const util = require("minecraft-server-util");

const SERVER_IP = process.env.SERVER_IP;
const PORT = 25565;

const RAILWAY_TOKEN = process.env.RAILWAY_TOKEN;
const SERVICE_ID = process.env.SERVICE_ID;

let starting = false;

async function isOnline() {
  try {
    await util.status(SERVER_IP, PORT, { timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

async function startServer() {
  if (starting) return;

  starting = true;
  console.log("Starting server...");

  try {
    await axios.post(
      "https://backboard.railway.app/graphql",
      {
        query: `
          mutation {
            serviceInstanceDeploy(serviceId: "${SERVICE_ID}") {
              id
            }
          }
        `
      },
      {
        headers: {
          Authorization: `Bearer ${RAILWAY_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );

    console.log("Start request sent.");
  } catch (err) {
    console.log(err.message);
  }

  setTimeout(() => (starting = false), 60000);
}

async function loop() {
  const online = await isOnline();

  if (!online) {
    console.log("Offline → waking...");
    await startServer();
  } else {
    console.log("Online");
  }
}

setInterval(loop, 30000);