const token = process.env.TELEGRAM_BOT_TOKEN;
const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
const siteUrl = process.env.TELEGRAM_SITE_URL;

if (!token || !webhookSecret || !siteUrl) {
  console.error('Faltan TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET o TELEGRAM_SITE_URL.');
  process.exit(1);
}

const response = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    url: `${siteUrl.replace(/\/$/, '')}/.netlify/functions/telegram-bot`,
    secret_token: webhookSecret,
    allowed_updates: ['message', 'callback_query'],
    drop_pending_updates: true
  })
});

const result = await response.json();
if (!result.ok) throw new Error(result.description);
console.log('Webhook configurado correctamente.');
