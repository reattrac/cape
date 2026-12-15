import { api } from './platform';
async function loadCheckout() {
  if (window.Razorpay) return;
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error('Could not load secure checkout. Please check your connection.'));
    document.head.appendChild(script);
  });
}
export async function checkout({
  program,
  upgrade = false,
  user,
  brand
}) {
  const order = await api('/api/orders', {
    method: 'POST',
    body: {
      program,
      upgrade
    }
  });
  if (order.demo) return api('/api/demo/pay', {
    method: 'POST',
    body: {
      orderId: order.id
    }
  });
  await loadCheckout();
  const payment = await new Promise((resolve, reject) => {
    const gateway = new window.Razorpay({
      key: order.keyId,
      order_id: order.providerOrderId,
      amount: order.amount,
      currency: 'INR',
      name: brand,
      description: upgrade ? 'Program upgrade' : program === 'project' ? '12-week foundations + project' : '4-week core foundations',
      prefill: {
        name: user.name,
        email: user.email
      },
      theme: {
        color: '#000000'
      },
      handler: resolve,
      modal: {
        ondismiss: () => reject(new Error('Checkout was closed. Your application is saved; no enrollment is confirmed until payment is verified.'))
      }
    });
    gateway.on('payment.failed', () => reject(new Error('The payment was not completed. Please retry from your saved application.')));
    gateway.open();
  });
  const result = await api('/api/payments/verify', {
    method: 'POST',
    body: {
      orderId: order.id,
      ...payment
    }
  });
  if (result.status === 'paid') return result;
  for (let attempt = 0; attempt < 10; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const updated = await api(`/api/orders/${order.id}`);
    if (updated.status === 'paid') return updated;
  }
  return {
    status: 'pending',
    message: 'Payment is still being verified. Do not pay again. Your enrollment will activate when capture is confirmed.'
  };
}
