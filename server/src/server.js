const app = require("./app");
const connectDB = require("./config/db");
const env = require("./config/env");

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  process.exit(1);
});

const startServer = async () => {
  await connectDB();

  const server = app.listen(env.PORT, () => {
    console.log(`API running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  });

  process.on("unhandledRejection", (error) => {
    console.error("Unhandled rejection:", error);
    server.close(() => process.exit(1));
  });
};

startServer();
