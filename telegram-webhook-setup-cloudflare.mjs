const token = process.env.TELEGRAM_BOT_TOKEN;
const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
const workerUrl = process.env.TELEGRAM_WORKER_URL;

if (!token || !webhookSecret || !workerUrl) {
  console.error('Faltan TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET o TELEGRAM_WORKER_URL.');
  process.exit(1);
}

const response = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    url: workerUrl.replace(/\/$/, ''),
    secret_token: webhookSecret,
    allowed_updates: ['message', 'callback_query'],
    drop_pending_updates: true
  })
});

const result = await response.json();
if (!result.ok) throw new Error(result.description);
console.log('Webhook configurado correctamente.');
