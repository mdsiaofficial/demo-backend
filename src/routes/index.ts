import { Request, Response, Router } from "express";

import { success_response } from "../utils/response_utils";
import { send_sms } from "../utils/otp_utils";
import address_router from "./address_routes";

const router = Router();

// API v1 routes
const v1_router = Router();

// Address routes (divisions, districts, subdistricts)
v1_router.use("/address", address_router);

v1_router.post("/send-sms", (req: Request, res: Response) => {
  const { phone_number, sms, sms_type } = req.body;
  const sms_res = send_sms(sms_type, phone_number, sms);
  success_response(res, sms_res, "sms sent");
});

// ! last
// Mount v1 routes under /api/v1
router.use("/v1", v1_router);
export default router;
