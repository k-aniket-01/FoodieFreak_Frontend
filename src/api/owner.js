// Canteen-owner-only API surface. The backend must still enforce owner RBAC.
import { ownerApi } from "./endpoints";
export default ownerApi;
export { ownerApi };
