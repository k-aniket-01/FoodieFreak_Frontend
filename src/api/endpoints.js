import { api } from "./client";

// Paths below follow the supplied OpenAPI document. Keep endpoint changes centralized here.
export const authApi = {
  register: body => api.post("/auth/register", body),
  // The OpenAPI document exposes both /auth/login and /login. /login declares the JSON body.
  login: body => api.post("/login", body),
  me: () => api.get("/auth/me"),
  refresh: refresh_token => api.post("/auth/refresh", { refresh_token }),
  logout: refresh_token => api.post("/auth/logout", { refresh_token }),
  forgotPassword: email => api.post("/auth/forgot/password", { email }),
  resetPassword: (token, body) => api.post("/auth/reset/password", body, { params: { token } }),
  updatePassword: body => api.patch("/update/password", body),
};
export const userApi = {
  profile: () => api.get("/get/user/profile"),
  updateProfile: body => api.put("/put/user/profile", body),
  deleteProfile: () => api.delete("/delete/user/profile"),
  orders: () => api.get("/get/users/orders"),
  payments: () => api.get("/get/users/payments"),
};
export const foodApi = {
  categories: () => api.get("/get/categories"),
  category: id => api.get(`/get/category/${id}`),
  createCategory: body => api.post("/post/category", body),
  updateCategory: (id, body) => api.put(`/put/category/${id}`, body),
  deleteCategory: id => api.delete(`/delete/category/${id}`),
  items: () => api.get("/get/food/items"),
  item: id => api.get(`/get/food/item/${id}`),
  createItem: body => api.post("/post/food/items", body),
  updateItem: (id, body) => api.put(`/put/food/item/${id}`, body),
  deleteItem: id => api.delete(`/delete/food/item/${id}`),
  availability: (id, is_available) => api.patch(`/patch/foods/${id}/availability`, { is_available }),
};
export const menuApi = {
  create: body => api.post("/post/daily/menu", body),
  today: () => api.get("/get/daily/menu/"),
  byDate: date => api.get(`/get/daily/menu/${date}`),
  update: (id, body) => api.put(`/put/daily/menu/${id}`, body),
  delete: id => api.delete(`/delete/daily/menu/item/${id}`),
  history: body => api.post("/get/daily/menu/history", body),
};
export const cartApi = {
  items: () => api.get("/get/cart/items"),
  add: body => api.post("/post/cart/item", body),
  update: (id, quantity) => api.put(`/put/cart/item/${id}`, { quantity }),
  remove: id => api.delete(`/delete/cart/item/${id}`),
  clear: () => api.delete("/clear/cart/items"),
  summary: () => api.get("/get/cart/summery"),
};
export const orderApi = {
  create: () => api.post("/post/order"),
  get: id => api.get(`/get/order/${id}`),
  history: body => api.post("/get/orders/history", body),
  cancel: id => api.patch(`/order/${id}/cancel`),
  status: id => api.get(`/order/${id}/status`),
  active: () => api.get("/get/orders/active"),
  canteenOrders: params => api.get("/get/canteen/orders", { params }),
  // Supplied OpenAPI path is /canteen/order{id}; verify backend route spelling if this returns 404.
  canteenOrder: id => api.get(`/canteen/order${id}`),
  prepare: id => api.patch(`/patch/canteen/order/${id}/prepare`),
  ready: id => api.patch(`/patch/canteen/order/${id}/ready`),
  complete: id => api.patch(`/patch/canteen/order/${id}/complete`),
  cancelCanteen: id => api.patch(`/patch/canteen/order/${id}/cancel`),
};
export const paymentApi = {
  create: order_id => api.post("/payment/create", { order_id }),
  verify: body => api.post("/payment/verify", body),
  history: params => api.get("/payment/history", { params }),
  get: id => api.get(`/payment/${id}`),
  refund: body => api.post("/refund/create", body),
  owner_history: body => api.post("/canteen/payments/", body)
};
export const notificationApi = {
  all: () => api.get("/notification/get"),
  unread: () => api.get("/notification/unread"),
  read: id => api.patch(`/notification/${id}/read`),
  readAll: () => api.patch("/notification/read/all"),
  remove: id => api.delete(`/notification/${id}/delete`),
};
export const reportApi = {
  stats: () => api.get("/dashboard/stats"),
  revenue: params => api.get("/dashboard/revenue", { params }),
  orders: params => api.get("/dashboard/orders", { params }),
  customerStats: params => api.get("/dashboard/customer/stats", { params }),
  recentOrders: params => api.get("/dashboard/recent/orders", { params }),
  dailySales: params => api.get("/analytics/daily/sales", { params }),
};
// Role-oriented API groups. Customer pages should use customerApi only;
// owner pages should use ownerApi only. Backend authorization remains authoritative.
export const customerApi = {
  profile: userApi.profile,
  updateProfile: userApi.updateProfile,
  deleteProfile: userApi.deleteProfile,
  orders: userApi.orders,
  payments: userApi.payments,
  categories: foodApi.categories,
  foodItems: foodApi.items,
  foodItem: foodApi.item,
  todayMenu: menuApi.today,
  menuByDate: menuApi.byDate,
  cartItems: cartApi.items,
  addCartItem: cartApi.add,
  updateCartItem: cartApi.update,
  removeCartItem: cartApi.remove,
  clearCart: cartApi.clear,
  cartSummary: cartApi.summary,
  createOrder: orderApi.create,
  orderHistory: orderApi.history,
  order: orderApi.get,
  cancelOrder: orderApi.cancel,
  orderStatus: orderApi.status,
  paymentHistory: paymentApi.history,
  createPayment: paymentApi.create,
  verifyPayment: paymentApi.verify,
  notifications: notificationApi.all,
  unreadNotifications: notificationApi.unread,
  markNotificationRead: notificationApi.read,
  markAllNotificationsRead: notificationApi.readAll,
};

export const ownerApi = {
  profile: userApi.profile,
  updateProfile: userApi.updateProfile,
  categories: foodApi.categories,
  createCategory: foodApi.createCategory,
  updateCategory: foodApi.updateCategory,
  deleteCategory: foodApi.deleteCategory,
  foodItems: foodApi.items,
  createFoodItem: foodApi.createItem,
  updateFoodItem: foodApi.updateItem,
  deleteFoodItem: foodApi.deleteItem,
  updateAvailability: foodApi.availability,
  createDailyMenu: menuApi.create,
  todayMenu: menuApi.today,
  menuByDate: menuApi.byDate,
  updateDailyMenu: menuApi.update,
  deleteDailyMenu: menuApi.delete,
  menuHistory: menuApi.history,
  canteenOrders: orderApi.canteenOrders,
  canteenOrder: orderApi.canteenOrder,
  prepareOrder: orderApi.prepare,
  markOrderReady: orderApi.ready,
  completeOrder: orderApi.complete,
  cancelOrder: orderApi.cancelCanteen,
  paymentHistory: paymentApi.owner_history,
  refundPayment: paymentApi.refund,
  dashboardStats: reportApi.stats,
  revenueReport: reportApi.revenue,
  ordersReport: reportApi.orders,
  customerStats: reportApi.customerStats,
  recentOrders: reportApi.recentOrders,
  dailySales: reportApi.dailySales,
  notifications: notificationApi.all,
  markNotificationRead: notificationApi.read,
  markAllNotificationsRead: notificationApi.readAll,
};
