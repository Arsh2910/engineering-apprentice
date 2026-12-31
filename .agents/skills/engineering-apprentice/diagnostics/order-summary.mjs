export function summarizeOrders(orders) {
  const completed = orders.filter(order => order.status === 'complete');
  return {
    count: completed.length,
    totalCents: completed.reduce((sum, order) => sum + order.totalCents, 0),
  };
}
