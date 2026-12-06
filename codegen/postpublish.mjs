// postpublish: the Discord announcement script lives only on the machine that has its webhook (scripts/ is not
// in git). From CI it is absent, and a missing announcement must not mark a successful publish as failed.
import { existsSync } from "node:fs";
if (existsSync("scripts/notify-discord.js")) await import(new URL("../scripts/notify-discord.js", import.meta.url));
else console.log("postpublish: no scripts/notify-discord.js here, no Discord announcement.");
