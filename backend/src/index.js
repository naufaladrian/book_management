// import { logger } from "./application/logging";
// import { web } from "./application/web";

import { logger } from "./application/logging.js";
import { web } from "./application/web.js";

web.listen(5000, () => {
  logger.info("Server is running on port 5000");
});
