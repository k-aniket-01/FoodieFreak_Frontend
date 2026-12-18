import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import RazorpayCheckout from "@razorpay/razorpay-js/checkout";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Check,
  Clock3,
  CreditCard,
  DollarSign,
  Download,
  Eye,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Utensils,
  X,
} from "lucide-react";
import { api, getErrorMessage } from "../api/client";
import { customerApi } from "../api/customer";
import { ownerApi } from "../api/owner";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import {
  Button,
  Card,
  DataTable,
  Empty,
  ErrorState,
  Field,
  Loading,
  PageHeader,
  SelectField,
  Stat,
} from "../components/UI";

const pick = (d) =>
  d?.data?.data ??
  d?.data?.result ??
  d?.data?.items ??
  d?.data?.orders ??
  d?.data?.payments ??
  d?.data?.notifications ??
  d?.data ??
  d;
const array = (d) => {
  const v = pick(d);
  if (Array.isArray(v)) return v;
  if (v && typeof v === "object") {
    for (const k of [
      "items",
      "results",
      "records",
      "data",
      "orders",
      "food_items",
      "categories",
      "notifications",
      "payments",
    ])
      if (Array.isArray(v[k])) return v[k];
  }
  return [];
};
const money = (n) =>
  n == null
    ? "—"
    : new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
      }).format(Number(n) || 0);
const date = (v) =>
  v
    ? new Date(v).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";
const status = (s) => (
  <span className={`status status-${String(s || "unknown").toLowerCase()}`}>
    {s || "Unknown"}
  </span>
);
const getId = (x) => x.id ?? x.food_item_id ?? x.order_id ?? x.payment_id;
const getName = (x) =>
  x.name ?? x.food_name ?? x.item_name ?? x.title ?? "Untitled";
function useLoad(loader, deps = []) {
  const [data, setData] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let live = true;
    setLoading(true);
    loader()
      .then((r) => {
        if (live) {
          setData(pick(r));
          setError("");
        }
      })
      .catch((e) => {
        if (live) setError(getErrorMessage(e));
      })
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [refresh, ...deps]);
  return { data, loading, error, reload: () => setRefresh((x) => x + 1) };
}
function useRole() {
  return useAuth().user?.role || "customer";
}

export function CustomerDashboard() {
  const orders = useLoad(() => customerApi.orders());
  const recentRows = array(orders.data).slice(0, 6);
  return (
    <>
      <PageHeader
        eyebrow="CUSTOMER OVERVIEW"
        title={`Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}`}
        description="Your food, orders and payments at a glance."
      />
      {orders.error && (
        <ErrorState message={orders.error} onRetry={orders.reload} />
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat
          label="My orders"
          value={orders.loading ? "…" : array(orders.data).length}
          icon={ShoppingBag}
          detail="Your order history"
        />
        <Stat
          label="Account"
          value="Active"
          icon={Activity}
          detail="Signed-in customer session"
        />
        <Stat
          label="Food catalogue"
          value="Explore"
          icon={Utensils}
          detail="Browse available food"
        />
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="panel-heading">
            <div>
              <h2 className="section-title">Your recent orders</h2>
              <p className="section-subtitle">
                Latest orders from your account
              </p>
            </div>
            <button
              className="text-sm font-semibold text-orange-600"
              onClick={() => (location.href = "/customer/orders")}
            >
              View all
            </button>
          </div>
          {orders.loading ? (
            <Loading />
          ) : orders.error ? (
            <ErrorState message={orders.error} onRetry={orders.reload} />
          ) : (
            <DataTable
              columns={[
                { key: "id", label: "Order" },
                { key: "created_at", label: "Placed", render: (v) => date(v) },
                { key: "status", label: "Status", render: (v) => status(v) },
                {
                  key: "total_amount",
                  label: "Amount",
                  render: (v) => money(v),
                },
              ]}
              rows={recentRows}
            />
          )}
        </Card>
        <Card>
          <h2 className="section-title mb-3">Quick actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Explore menu", "/customer/menu", Utensils],
              ["My cart", "/customer/cart", ShoppingBag],
              ["Track orders", "/customer/orders", Package],
              ["Payments", "/customer/payments", CreditCard],
            ].map(([t, p, I]) => (
              <a key={p} href={p} className="quick-link">
                <I size={20} />
                <span>{t}</span>
                <ArrowUpRight size={14} className="ml-auto" />
              </a>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export function OwnerDashboard() {
  const stats = useLoad(() => ownerApi.dashboardStats());
  const recent = useLoad(() => ownerApi.recentOrders({ page: 1, per_page: 6 }));
  const metrics = stats.data?.stats || stats.data || {};
  return (
    <>
      <PageHeader
        eyebrow="OWNER OVERVIEW"
        title={`Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}`}
        description="Monitor canteen orders, revenue and customer activity."
      />
      {stats.error && (
        <ErrorState message={stats.error} onRetry={stats.reload} />
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Total orders"
          value={metrics.total_orders ?? metrics.orders ?? "—"}
          icon={ShoppingBag}
        />
        <Stat
          label="Total revenue"
          value={money(metrics.total_revenue ?? metrics.revenue)}
          icon={DollarSign}
        />
        <Stat
          label="Customers"
          value={metrics.total_customers ?? metrics.customers ?? "—"}
          icon={Activity}
        />
        <Stat
          label="Pending orders"
          value={metrics.active_orders ?? "—"}
          icon={Clock3}
        />
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="panel-heading">
            <div>
              <h2 className="section-title">Recent canteen orders</h2>
              <p className="section-subtitle">
                Latest orders across your canteen
              </p>
            </div>
            <button
              className="text-sm font-semibold text-orange-600"
              onClick={() => (location.href = "/owner/orders")}
            >
              View all
            </button>
          </div>
          {recent.loading ? (
            <Loading />
          ) : recent.error ? (
            <ErrorState message={recent.error} onRetry={recent.reload} />
          ) : (
            <DataTable
              columns={[
                { key: "id", label: "Order" },
                { key: "created_at", label: "Placed", render: (v) => date(v) },
                { key: "status", label: "Status", render: (v) => status(v) },
                {
                  key: "total_amount",
                  label: "Amount",
                  render: (v) => money(v),
                },
              ]}
              rows={array(recent.data).slice(0, 6)}
            />
          )}
        </Card>
        <Card>
          <h2 className="section-title mb-3">Management shortcuts</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Manage food", "/owner/foods", Utensils],
              ["Manage orders", "/owner/orders", ShoppingBag],
              ["Daily menu", "/owner/menu", Package],
              ["Reports", "/owner/reports", Activity],
            ].map(([t, p, I]) => (
              <a key={p} href={p} className="quick-link">
                <I size={20} />
                <span>{t}</span>
                <ArrowUpRight size={14} className="ml-auto" />
              </a>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export function MenuPage() {
  const { data, loading, error, reload } = useLoad(() =>
    customerApi.todayMenu(),
  );

  const cats = useLoad(() => customerApi.categories());
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const { setCartCount } = useCart();

  // Extract nested food_item details
  const foods = array(data).filter((menu) => {
    const f = menu.food_item;

    if (!f) return false;

    return (
      getName(f).toLowerCase().includes(query.toLowerCase()) &&
      (category === "all" || String(f.category_id) === category)
    );
  });

  const add = async (menu) => {
    try {
      await customerApi.addCartItem({
        food_item_id: menu.food_item.id,
        quantity: 1,
      });

      setCartCount((c) => c + 1);
      toast.success(`${getName(menu.food_item)} added to cart`);
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="CUSTOMER MENU"
        title="Explore the menu"
        description="Find something delicious from today's canteen selection."
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-3.5 text-slate-400"
          />

          <input
            className="field pl-10"
            placeholder="Search food items..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select
          className="field sm:max-w-56"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">All categories</option>

          {array(cats.data).map((c) => (
            <option key={getId(c)} value={getId(c)}>
              {getName(c)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : foods.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {foods.map((menu) => {
            const f = menu.food_item;

            const available =
              menu.is_available &&
              f.is_available &&
              f.is_active &&
              menu.available_qty > 0;

            return (
              <Card key={menu.id} className="overflow-hidden !p-0">
                <div className="food-placeholder">
                  <Utensils size={32} />
                  <span>FoodieFreak</span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-bold text-slate-900">{getName(f)}</h3>

                    <span className="font-bold text-orange-600">
                      {money(f.price)}
                    </span>
                  </div>

                  <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
                    {f.description || "Freshly prepared and ready to order."}
                  </p>

                  <div className="mt-3 text-xs text-slate-500">
                    {available
                      ? `${menu.available_qty} available`
                      : "Currently unavailable"}
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      {available ? "Available" : "Sold out"}
                    </span>

                    <Button disabled={!available} onClick={() => add(menu)}>
                      <Plus size={15} /> Add to cart
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Empty
          title="No food items found"
          description="Try another search or check back later."
        />
      )}
    </>
  );
}

export function CartPage() {
  const [cart, setCart] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const { setCartCount } = useCart();
  const navigate = useNavigate();
  const load = () => {
    setLoading(true);
    Promise.all([customerApi.cartItems(), customerApi.cartSummary()])
      .then(([a, b]) => setCart({ items: array(a), summary: pick(b) }))
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);
  const items = cart?.items || [];
  const update = async (id, q) => {
    try {
      if (q <= 0) await customerApi.removeCartItem(id);
      else await customerApi.updateCartItem(id, q);
      load();
      setCartCount(items.length);
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  
const checkout = async () => {
  try {
    // Step 1: Create food order
    const orderResponse = await customerApi.createOrder();
    const order = pick(orderResponse);

    const orderId = order?.id ?? order?.order_id;

    if (!orderId) {
      throw new Error("Order ID was not returned.");
    }

    // Step 2: Create payment
    const paymentResponse = await customerApi.createPayment(orderId);
    const payment = pick(paymentResponse);

    console.log("PAYMENT RESPONSE:", payment);

    // Follow the working HTML response contract
    const paymentId = payment?.payment_id;
    const gatewayOrderId =
      payment?.gateway_order_id || payment?.id;

    if (!paymentId || !gatewayOrderId) {
      throw new Error("Invalid payment details returned by server.");
    }

    // Step 3: Razorpay key
    const razorpayKey =
      payment.key_id || import.meta.env.VITE_RAZORPAY_KEY_ID;

    if (!razorpayKey) {
      throw new Error("Razorpay Key ID is missing.");
    }

    // Step 4: Checkout options
    const options = {
      key: razorpayKey,
      amount: payment.amount,
      currency: payment.currency,
      name: "FoodieFreak",
      description: "Order Payment",
      order_id: gatewayOrderId,

      handler: async (response) => {
        try {
          // Step 5: Verify payment
          const verifyResponse = await customerApi.verifyPayment({
            payment_id: paymentId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });

          const verifyData = pick(verifyResponse);

          if (verifyData === true) {
            toast.success("Payment verified successfully!");
            setCartCount(0);
            navigate("/customer/orders");
          } else {
            throw new Error("Payment verification failed.");
          }

        } catch (error) {
          console.error("Verification error:", error);
          toast.error(getErrorMessage(error));
        }
      },

      modal: {
        ondismiss: () => {
          toast.error("Payment popup closed by user.");
        },
      },

      theme: {
        color: "#3399cc",
      },
    };

    // Step 6: Initialize npm Razorpay SDK
    const razorpay = await RazorpayCheckout(options);

    razorpay.on("payment.failed", (response) => {
      console.error("Payment failed:", response.error);
      toast.error(
        response.error?.description || "Payment failed."
      );
    });

    // Step 7: Open checkout
    razorpay.open();

  } catch (error) {
    console.error("Checkout error:", error);
    toast.error(getErrorMessage(error));
  }
};

  if (loading) return <Loading />;
  return (
    <>
      <PageHeader
        eyebrow="YOUR CART"
        title="Shopping cart"
        description="Review your items before placing your order."
      />
      <Card>
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length ? (
          <>
            <div className="divide-y divide-slate-100">
              {items.map((it) => (
                <div
                  key={getId(it)}
                  className="flex flex-wrap items-center gap-4 py-4 first:pt-0"
                >
                  <div className="food-thumb">
                    <Utensils />
                  </div>
                  <div className="min-w-32 flex-1">
                    <div className="font-semibold">
                      {getName(it.food_item || it)}
                    </div>
                    <div className="text-sm text-slate-400">
                      {money(it.price ?? it.food_item?.price)} each
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      className="qty-btn"
                      onClick={() => update(getId(it), Number(it.quantity) - 1)}
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-sm font-semibold">
                      {it.quantity}
                    </span>
                    <button
                      className="qty-btn"
                      onClick={() => update(getId(it), Number(it.quantity) + 1)}
                    >
                      +
                    </button>
                  </div>
                  <div className="w-24 text-right font-bold">
                    {money(
                      (it.price ?? it.food_item?.price) * (it.quantity || 1),
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-col items-end border-t border-slate-100 pt-5">
              <div className="mb-4 flex w-full max-w-xs justify-between text-lg font-extrabold">
                <span>Total</span>
                <span>
                  {money(
                    cart.summary?.total_amount ??
                      cart.summary?.total ??
                      items.reduce(
                        (s, i) =>
                          s +
                          (i.price ?? i.food_item?.price ?? 0) *
                            (i.quantity || 1),
                        0,
                      ),
                  )}
                </span>
              </div>
              <Button onClick={checkout}>
                Place order <ArrowUpRight size={16} />
              </Button>
            </div>
          </>
        ) : (
          <Empty
            title="Your cart is empty"
            description="Explore the menu and add something you like."
          />
        )}
      </Card>
    </>
  );
}
export function OrdersPage({ owner = false }) {
  const [filters, setFilters] = useState({
    status: "ALL",
    page: 1,
    per_page: 20,
  });
  const loader = () =>
    owner
      ? ownerApi.canteenOrders(filters)
      : customerApi.orderHistory({ pagination: { page: 1, per_page: 20 } });
  const { data, loading, error, reload } = useLoad(loader, [
    owner,
    filters.status,
    filters.page,
  ]);
  const rows = array(data);
  const act = async (id, action) => {
    try {
      await (owner
        ? ownerApi[
            {
              prepare: "prepareOrder",
              ready: "markOrderReady",
              complete: "completeOrder",
              cancel: "cancelOrder",
            }[action]
          ](id)
        : customerApi.cancelOrder(id));
      toast.success("Order updated");
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };
  return (
    <>
      <PageHeader
        eyebrow={owner ? "CANTEEN OPERATIONS" : "ORDER HISTORY"}
        title={owner ? "Manage orders" : "Your orders"}
        description={
          owner
            ? "Review incoming orders and move them through the preparation workflow."
            : "Track your current and previous food orders."
        }
      />
      {owner && (
        <div className="mb-4 max-w-xs">
          <SelectField
            label="Filter by status"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            {[
              "ALL",
              "PENDING",
              "PREPARING",
              "READY",
              "COMPLETED",
              "CANCELLED",
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </SelectField>
        </div>
      )}
      <Card>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <DataTable
            columns={[
              { key: "id", label: "Order ID" },
              { key: "user_id", label: "Customer" },
              { key: "created_at", label: "Created", render: (v) => date(v) },
              { key: "total_items", label: "Items" },
              { key: "total_amount", label: "Amount", render: (v) => money(v) },
              {
                key: "status",
                label: "Order Status",
                render: (v) => status(v),
              },
              {
                key: "actions",
                label: "Actions",
                render: (_, r) =>
                  owner ? (
                    <div className="flex flex-wrap gap-2">
                      {r.status === "PENDING" && (
                        <button
                          className="text-xs font-semibold text-orange-600"
                          onClick={() => act(getId(r), "prepare")}
                        >
                          Prepare
                        </button>
                      )}
                      {r.status === "PREPARING" && (
                        <button
                          className="text-xs font-semibold text-emerald-600"
                          onClick={() => act(getId(r), "ready")}
                        >
                          Mark ready
                        </button>
                      )}
                      {r.status === "READY" && (
                        <button
                          className="text-xs font-semibold text-blue-600"
                          onClick={() => act(getId(r), "complete")}
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  ),
              },
            ]}
            rows={rows}
          />
        )}
      </Card>
    </>
  );
}
export function OwnerFoods() {
  const { data, loading, error, reload } = useLoad(() => ownerApi.foodItems());
  const cats = useLoad(() => ownerApi.categories());
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category_id: "",
  });
  const save = async (e) => {
    e.preventDefault();
    try {
      await ownerApi.createFoodItem({
        ...form,
        price: form.price ? Number(form.price) : null,
        category_id: Number(form.category_id),
      });
      toast.success("Food item created");
      setModal(false);
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };
  const remove = async (id) => {
    if (!confirm("Delete this food item?")) return;
    try {
      await ownerApi.deleteFoodItem(id);
      toast.success("Deleted");
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };
  return (
    <>
      <PageHeader
        eyebrow="MENU MANAGEMENT"
        title="Food items"
        description="Create, update and manage the food available to customers."
        action={
          <Button onClick={() => setModal(true)}>
            <Plus size={16} /> Add food item
          </Button>
        }
      />
      <Card>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <DataTable
            columns={[
              { key: "id", label: "ID" },
              {
                key: "name",
                label: "Food item",
                render: (v, r) => v || getName(r),
              },
              { key: "category_id", label: "Category" },
              { key: "price", label: "Price", render: (v) => money(v) },
              {
                key: "is_available",
                label: "Availability",
                render: (v) =>
                  status(v === false ? "Unavailable" : "Available"),
              },
              {
                key: "actions",
                label: "Actions",
                render: (_, r) => (
                  <button
                    className="text-sm font-semibold text-red-500"
                    onClick={() => remove(getId(r))}
                  >
                    Delete
                  </button>
                ),
              },
            ]}
            rows={array(data)}
          />
        )}
      </Card>
      {modal && (
        <Modal title="Add food item" onClose={() => setModal(false)}>
          <form onSubmit={save} className="space-y-3">
            <Field
              label="Food name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Field
              label="Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
            <Field
              label="Price (INR)"
              type="number"
              min="0"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <SelectField
              label="Category"
              required
              value={form.category_id}
              onChange={(e) =>
                setForm({ ...form, category_id: e.target.value })
              }
            >
              <option value="">Select category</option>
              {array(cats.data).map((c) => (
                <option key={getId(c)} value={getId(c)}>
                  {getName(c)}
                </option>
              ))}
            </SelectField>
            <Button type="submit">Save food item</Button>
          </form>
        </Modal>
      )}
    </>
  );
}
export function CategoriesPage() {
  const { data, loading, error, reload } = useLoad(() => ownerApi.categories());
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const add = async (e) => {
    e.preventDefault();
    try {
      await ownerApi.createCategory({ name, description });
      toast.success("Category created");
      setName("");
      setDescription("");
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };
  const del = async (id) => {
    if (!confirm("Delete category?")) return;
    try {
      await ownerApi.deleteCategory(id);
      reload();
      toast.success("Category deleted");
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };
  return (
    <>
      <PageHeader
        eyebrow="MENU MANAGEMENT"
        title="Categories"
        description="Organize food items into categories."
      />
      <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
        <Card>
          <h2 className="section-title mb-4">Add a category</h2>
          <form onSubmit={add} className="space-y-3">
            <Field
              label="Category name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Field
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Button type="submit">
              <Plus size={15} /> Create category
            </Button>
          </form>
        </Card>
        <Card>
          <h2 className="section-title mb-4">All categories</h2>
          {loading ? (
            <Loading />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <DataTable
              columns={[
                { key: "id", label: "ID" },
                {
                  key: "name",
                  label: "Category",
                  render: (v, r) => v || getName(r),
                },
                { key: "description", label: "Description" },
                {
                  key: "actions",
                  label: "",
                  render: (_, r) => (
                    <button
                      className="text-sm text-red-500"
                      onClick={() => del(getId(r))}
                    >
                      Delete
                    </button>
                  ),
                },
              ]}
              rows={array(data)}
            />
          )}
        </Card>
      </div>
    </>
  );
}
export function DailyMenu() {
  const { data, loading, error, reload } = useLoad(() => ownerApi.todayMenu());
  const foods = useLoad(() => ownerApi.foodItems());
  const [dateValue, setDateValue] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [selected, setSelected] = useState({});

  const publish = async () => {
    try {
      const food_items = Object.entries(selected)
        .filter(([, qty]) => Number(qty) > 0)
        .map(([id, qty]) => ({
          food_item_id: Number(id),
          available_qty: Number(qty),
        }));

      if (!food_items.length) {
        toast.error("Please select at least one food item");
        return;
      }

      await ownerApi.createDailyMenu({
        menu_date: dateValue,
        food_items,
      });

      toast.success("Daily menu published");
      setSelected({});
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="MENU MANAGEMENT"
        title="Daily menu"
        description="Choose which food items are available for a selected date."
      />
      <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="section-title">Available food items</h2>
            <input
              className="field max-w-40"
              type="date"
              value={dateValue}
              onChange={(e) => setDateValue(e.target.value)}
            />
          </div>
          {foods.loading ? (
            <Loading />
          ) : foods.error ? (
            <ErrorState message={foods.error} />
          ) : (
            array(foods.data).map((f) => {
              const id = getId(f);
              const isSelected = selected[id] !== undefined;

              return (
                <div
                  key={id}
                  className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0"
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-orange-600"
                    checked={isSelected}
                    onChange={(e) => {
                      setSelected((prev) => {
                        const updated = { ...prev };

                        if (e.target.checked) {
                          updated[id] = 20;
                        } else {
                          delete updated[id];
                        }

                        return updated;
                      });
                    }}
                  />

                  <span className="flex-1 text-sm font-medium">
                    {getName(f)}
                  </span>

                  <span className="text-sm text-slate-500">
                    {money(f.price)}
                  </span>

                  {isSelected && (
                    <input
                      type="number"
                      min="1"
                      className="field w-20"
                      value={selected[id]}
                      onChange={(e) =>
                        setSelected((prev) => ({
                          ...prev,
                          [id]: Number(e.target.value),
                        }))
                      }
                    />
                  )}
                </div>
              );
            })
          )}
          <Button onClick={publish}>Publish daily menu</Button>
        </Card>
        <Card>
          <h2 className="section-title mb-4">Current menu</h2>
          {loading ? (
            <Loading />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <DataTable
              columns={[
                { key: "food_item_id", label: "Food ID" },
                { key: "available_qty", label: "Qty" },
                {
                  key: "is_available",
                  label: "Available",
                  render: (v) => status(v ? "Yes" : "No"),
                },
              ]}
              rows={array(data)}
            />
          )}
        </Card>
      </div>
    </>
  );
}

export function PaymentsPage({ owner = false }) {
  const { data, loading, error, reload } = useLoad(() =>
    owner
      ? ownerApi.paymentHistory({ page: 1, per_page: 50 })
      : customerApi.paymentHistory({ page: 1, per_page: 50 }),
  );

  const refund = async (r) => {
    const reason = prompt("Refund reason (optional):") || "Customer request";

    try {
      await ownerApi.refundPayment({
        payment_id: r.payment_id,
        reason,
      });

      toast.success("Refund request submitted");
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const columns = [
    {
      key: owner ? "payment_id" : "id",
      label: "Payment ID",
    },
    {
      key: "order_id",
      label: "Order ID",
    },
    ...(owner
      ? [
          {
            key: "name",
            label: "Customer",
          },
        ]
      : [
          {
            key: "gateway_payment_id",
            label: "Gateway Reference",
          },
        ]),
    {
      key: "amount",
      label: "Amount",
      render: (v, r) => money(v, r.currency || "INR"),
    },
    {
      key: "gateway",
      label: "Gateway",
    },
    {
      key: "payment_method",
      label: "Payment Method",
    },
    {
      key: "status",
      label: "Payment Status",
      render: (v) => status(v),
    },
    ...(!owner
      ? [
          {
            key: "paid_at",
            label: "Paid At",
            render: (v) => date(v),
          },
        ]
      : []),
    ...(owner
      ? [
          {
            key: "actions",
            label: "Actions",
            render: (_, r) =>
              r.status === "SUCCESS" ? (
                <button
                  className="text-xs font-semibold text-orange-600"
                  onClick={() => refund(r)}
                >
                  Create refund
                </button>
              ) : null,
          },
        ]
      : []),
  ];

  return (
    <>
      <PageHeader
        eyebrow="PAYMENTS"
        title={owner ? "Payment Management" : "Payment History"}
        description={
          owner
            ? "Monitor customer payments and manage refunds."
            : "Review your payment history and transaction details."
        }
      />

      <Card>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <DataTable columns={columns} rows={array(data)} />
        )}
      </Card>
    </>
  );
}

export function NotificationsPage() {
  const role = useAuth().user?.role;
  const notificationApi = role === "owner" ? ownerApi : customerApi;
  const { data, loading, error, reload } = useLoad(() =>
    notificationApi.notifications(),
  );
  const mark = async (id) => {
    try {
      await notificationApi.markNotificationRead(id);
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };
  const all = async () => {
    try {
      await notificationApi.markAllNotificationsRead();
      toast.success("All marked as read");
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };
  return (
    <>
      <PageHeader
        eyebrow="UPDATES"
        title="Notifications"
        description="Stay up to date with order and account activity."
        action={
          <Button variant="secondary" onClick={all}>
            <Check size={15} /> Mark all read
          </Button>
        }
      />
      <Card>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : array(data).length ? (
          array(data).map((n) => (
            <div
              key={getId(n)}
              className="flex gap-3 border-b border-slate-100 py-4 last:border-0"
            >
              <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                <Bell size={18} />
              </div>
              <div className="flex-1">
                <div className="font-semibold">
                  {n.title || n.message || "Notification"}
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {n.description || n.body || ""}
                </p>
                <div className="mt-2 text-xs text-slate-400">
                  {date(n.created_at)}
                </div>
              </div>
              {!n.is_read && (
                <button
                  className="text-xs font-semibold text-orange-600"
                  onClick={() => mark(getId(n))}
                >
                  Mark read
                </button>
              )}
            </div>
          ))
        ) : (
          <Empty title="You're all caught up" />
        )}
      </Card>
    </>
  );
}
export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });
  const [busy, setBusy] = useState(false);
  const profileApi = user?.role === "owner" ? ownerApi : customerApi;
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = pick(await profileApi.updateProfile(form));
      const next = { ...user, ...(res.user || res), ...form };
      setUser(next);
      localStorage.setItem("ff_user", JSON.stringify(next));
      toast.success("Profile updated");
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <PageHeader
        eyebrow="ACCOUNT"
        title="My profile"
        description="Manage your personal account details."
      />
      <Card className="max-w-2xl">
        <form onSubmit={save} className="space-y-4">
          <Field
            label="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Field
            label="Email address"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Field
            label="Phone number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Button type="submit" disabled={busy}>
            {busy ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </Card>
    </>
  );
}

export function ReportsPage() {
  const [range, setRange] = useState({ start_date: "", end_date: "" });
  const [kind, setKind] = useState("revenue");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  
const run = async (pdf) => {
  setBusy(true);

  try {
    const params = { ...range, pdf };

    const res =
      kind === "revenue"
        ? await ownerApi.revenueReport(params)
        : kind === "orders"
          ? await ownerApi.ordersReport(params)
          : kind === "customers"
            ? await ownerApi.customerStats(params)
            : await ownerApi.dailySales(params);

    if (pdf) {
      const blob =
        res.data instanceof Blob
          ? res.data
          : new Blob([res.data], { type: "application/pdf" });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `foodiefreak-${kind}.pdf`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);

      toast.success("PDF downloaded successfully");
    } else {
      setResult(pick(res));
      toast.success("Report loaded");
    }
  } catch (e) {
    toast.error(getErrorMessage(e));
  } finally {
    setBusy(false);
  }
};

  return (
    <>
      <PageHeader
        eyebrow="INSIGHTS"
        title="Reports & analytics"
        description="Generate revenue, order and customer reports from backend analytics."
      />
      <Card>
        <div className="grid gap-3 md:grid-cols-4">
          <SelectField
            label="Report type"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            <option value="revenue">Revenue</option>
            <option value="orders">Orders</option>
            <option value="customers">Customer statistics</option>
            <option value="daily">Daily sales</option>
          </SelectField>
          <Field
            label="Start date"
            type="date"
            value={range.start_date}
            onChange={(e) => setRange({ ...range, start_date: e.target.value })}
          />
          <Field
            label="End date"
            type="date"
            value={range.end_date}
            onChange={(e) => setRange({ ...range, end_date: e.target.value })}
          />
          <div className="flex items-end gap-2">
            <Button disabled={busy} onClick={() => run(false)}>
              {busy ? "Loading..." : "Generate"}
            </Button>
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => run(true)}
            >
              <Download size={15} /> PDF
            </Button>
          </div>
        </div>
      </Card>
      {result && (
        // <Card className="mt-5">
        //   <h2 className="section-title mb-3">Report response</h2>
        //   <pre className="max-h-[500px] overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-emerald-200">
        //     {JSON.stringify(result, null, 2)}
        //   </pre>
        // </Card>

        <Card className="mt-5 overflow-hidden border border-slate-200 dark:border-slate-700 shadow-lg rounded-2xl">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-b border-slate-200 dark:border-slate-700">
            <div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                Order Analytics
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Overview of your order performance
              </p>
            </div>
            <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
              Report Generated
            </span>
          </div>

          <div className="p-5 space-y-7">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl p-4 bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-md">
                <p className="text-sm text-indigo-100">Total Orders</p>
                <h3 className="text-3xl font-bold mt-2">
                  {result?.total_orders ?? 0}
                </h3>
                <p className="text-xs text-indigo-100 mt-2">
                  Orders in selected period
                </p>
              </div>

              <div className="rounded-xl p-4 bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-md">
                <p className="text-sm text-emerald-100">Completed Orders</p>
                <h3 className="text-3xl font-bold mt-2">
                  {result?.status_summary?.completed ?? 0}
                </h3>
                <p className="text-xs text-emerald-100 mt-2">
                  Successfully completed
                </p>
              </div>

              <div className="rounded-xl p-4 bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md">
                <p className="text-sm text-amber-100">Pending Orders</p>
                <h3 className="text-3xl font-bold mt-2">
                  {result?.status_summary?.active_orders ?? 0}
                </h3>
                <p className="text-xs text-amber-100 mt-2">
                  Awaiting processing
                </p>
              </div>
            </div>

            {/* Date Range */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                  Report Period
                </p>
                <p className="text-sm font-semibold text-slate-800 dark:text-white mt-1">
                  {result?.start_date}{" "}
                  <span className="text-indigo-500 mx-2">→</span>{" "}
                  {result?.end_date}
                </p>
              </div>
              <span className="text-xs font-medium px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                Custom Date Range
              </span>
            </div>

            {/* Status Summary */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-slate-800 dark:text-white">
                  Order Status Breakdown
                </h3>
                <span className="text-xs text-slate-500">
                  {result?.total_orders ?? 0} total
                </span>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      <th className="px-4 py-3 text-left font-semibold">
                        Order Status
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Count
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Percentage
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(result?.status_summary || {}).map(
                      ([status, count], index) => {
                        const styles = {
                          pending:
                            "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
                          preparing:
                            "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
                          ready:
                            "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
                          completed:
                            "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
                          cancelled:
                            "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
                        };

                        const percentage = result?.total_orders
                          ? ((count / result.total_orders) * 100).toFixed(1)
                          : "0.0";

                        return (
                          <tr
                            key={status}
                            className="border-t border-slate-100 dark:border-slate-700 hover:bg-indigo-50/50 dark:hover:bg-slate-800/70 transition-colors"
                          >
                            <td className="px-4 py-3.5">
                              <span
                                className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold capitalize ${styles[status] || "bg-slate-100 text-slate-600"}`}
                              >
                                {status}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-right font-bold text-slate-800 dark:text-white">
                              {count}
                            </td>
                            <td className="px-4 py-3.5 text-right text-slate-500 dark:text-slate-400">
                              {percentage}%
                            </td>
                          </tr>
                        );
                      },
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Order Trend */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">
                    Daily Order Trend
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Daily order activity during the selected period
                  </p>
                </div>
                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {result?.order_trend?.length ?? 0} Days
                </span>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
                      <th className="px-4 py-3 text-left font-semibold">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left font-semibold">
                        Order Activity
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Orders
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {result?.order_trend?.length > 0 ? (
                      result.order_trend.map((item, index) => {
                        const maxOrders = Math.max(
                          ...result.order_trend.map((row) => row.orders),
                          1,
                        );

                        return (
                          <tr
                            key={`${item.t_date}-${index}`}
                            className="border-t border-slate-100 dark:border-slate-700 hover:bg-indigo-50/50 dark:hover:bg-slate-800/70 transition-colors"
                          >
                            <td className="px-4 py-4 font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                              {item.t_date}
                            </td>
                            <td className="px-4 py-4">
                              <div className="h-2.5 w-full max-w-48 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                                  style={{
                                    width: `${(item.orders / maxOrders) * 100}%`,
                                  }}
                                />
                              </div>
                            </td>
                            <td className="px-4 py-4 text-right">
                              <span className="inline-flex min-w-9 justify-center rounded-lg bg-indigo-100 dark:bg-indigo-900/40 px-2.5 py-1 font-bold text-indigo-700 dark:text-indigo-300">
                                {item.orders}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan="3"
                          className="px-4 py-8 text-center text-slate-500"
                        >
                          No order trend data available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </Card>
      )}
    </>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
