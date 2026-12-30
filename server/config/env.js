const required = ["MONGO_URI", "JWT_SECRET"];

export const assertEnv = () => {
  const missing = required.filter((key) => !process.env[key]?.trim());

  if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(", ")}`);
    process.exit(1);
  }

  if (process.env.NODE_ENV === "production" && !process.env.CLIENT_URL?.trim()) {
    console.error("Missing CLIENT_URL in production");
    process.exit(1);
  }
};