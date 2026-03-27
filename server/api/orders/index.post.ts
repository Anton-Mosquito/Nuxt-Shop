import { orderRequestSchema, type OrderRequest } from "~~/shared/schemas";
import { createOrder, createUser } from "~~/server/services";
import { getRequestContext } from "~~/server/utils/requestContext";

export default defineEventHandler(async (event): Promise<{ id: number }> => {
  // 🎓 DAY 7 — useRequestEvent / useRequestURL / useRequestHeaders
  // via our getRequestContext() helper from Day 5.
  // Logs every checkout attempt with origin + user-agent for analytics.
  const ctx = getRequestContext();
  if (import.meta.dev) {
    console.info(
      "[order] POST from",
      ctx.origin,
      "| ua:",
      ctx.userAgent ?? "unknown",
    );
  }

  const {
    items,
    customer: { email, password, name, phone, address },
  } = await readValidatedBody<OrderRequest>(event, orderRequestSchema.parse);

  const newUser = await createUser({
    email,
    password,
    name,
    phone,
    deliveryAddress: address,
  });

  await setUserSession(event, {
    user: {
      id: newUser.id,
      email: newUser.email,
    },
    loggedInAt: Date.now(),
  });

  const order = await createOrder(newUser.id, items);

  setResponseHeader(event, "X-Order-Id", String(order.id));
  setResponseHeader(event, "Cache-Control", "no-store");

  return { id: order.id };
});
