import config from "@payload-config";
import {
  REST_DELETE,
  REST_GET,
  REST_OPTIONS,
  REST_PATCH,
  REST_POST,
  REST_PUT,
} from "@payloadcms/next/routes";
import { localREST } from "../../../../local-request";
export const GET = localREST(REST_GET(config));
export const POST = localREST(REST_POST(config));
export const DELETE = localREST(REST_DELETE(config));
export const PATCH = localREST(REST_PATCH(config));
export const PUT = localREST(REST_PUT(config));
export const OPTIONS = localREST(REST_OPTIONS(config));
