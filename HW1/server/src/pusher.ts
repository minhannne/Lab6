import Pusher from "pusher";

const {
  PUSHER_APP_ID: appId,
  PUSHER_KEY: key,
  PUSHER_SECRET: secret,
  PUSHER_CLUSTER: cluster,
} = process.env;

if (!appId || !key || !secret || !cluster) {
  throw new Error("Missing Pusher configuration in server/.env");
}

export const pusher = new Pusher({ appId, key, secret, cluster, useTLS: true });