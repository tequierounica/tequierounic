const botToken = process.env.TELEGRAM_BOT_TOKEN;
const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
const humanContactUrl = 'https://t.me/Tequierounic';

const menuKeyboard = {
  inline_keyboard: [
    [{ text: 'Ver productos', callback_data: 'products' }],
    [{ text: 'Consultar disponibilidad', callback_data: 'availability' }],
    [{ text: 'Pedidos personalizados', callback_data: 'custom' }],
    [{ text: 'Envíos y entregas', callback_data: 'shipping' }],
    [{ text: 'Dónde estamos', callback_data: 'location' }],
    [{ text: 'Hablar con una persona', callback_data: 'human' }]
  ]
};

const responses = {
  products: 'Hacemos productos textiles hechos a mano: neceseres, bolsos, almohadones materos, pantuflas y otros accesorios para disfrutar y regalar.',
  availability: 'Para consultar disponibilidad, escribinos el nombre del producto que te interesa. También podés enviarnos una foto o contarnos qué estás buscando.',
  custom: 'Sí, hacemos pedidos personalizados. Contanos qué producto imaginás, qué colores o telas preferís y para cuándo lo necesitás.',
  shipping: 'Coordinamos la entrega o el envío según la localidad. Escribinos desde qué zona nos contactás y te indicamos la alternativa disponible.',
  location: 'Estamos en Villa Adelina, San Isidro, Buenos Aires. La atención se coordina previamente por mensaje.'
};

async function telegram(method, body) {
  const response = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });
  const result = await response.json();
  if (!result.ok) throw new Error(`${method}: ${result.description}`);
  return result.result;
}

async function sendMenu(chatId, messageId) {
  const payload = {
    chat_id: chatId,
    text: '¡Hola! Somos Te Quiero Unic 🌿\n\n¿En qué podemos ayudarte?',
    reply_markup: menuKeyboard
  };
  return messageId
    ? telegram('editMessageText', { ...payload, message_id: messageId })
    : telegram('sendMessage', payload);
}

async function sendHumanPrompt(chatId, messageId) {
  const payload = {
    chat_id: chatId,
    text: 'Hola, soy María, la asistente virtual de Te Quiero Unic 🌿\n\nDejá acá tu consulta y, a la brevedad, nos pondremos en contacto con vos.',
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Escribir a Te Quiero Unic', url: humanContactUrl }],
        [{ text: 'Volver al menú', callback_data: 'menu' }]
      ]
    }
  };
  return messageId
    ? telegram('editMessageText', { ...payload, message_id: messageId })
    : telegram('sendMessage', payload);
}

async function handleMessage(message) {
  const text = message.text?.trim();
  if (!text) return;
  if (/contact(ar|o)|persona|asesor|consulta/i.test(text)) {
    await sendHumanPrompt(message.chat.id);
    return;
  }
  await sendMenu(message.chat.id);
}

async function handleCallback(callback) {
  await telegram('answerCallbackQuery', { callback_query_id: callback.id });
  const chatId = callback.message.chat.id;
  const messageId = callback.message.message_id;

  if (callback.data === 'menu') {
    await sendMenu(chatId, messageId);
    return;
  }

  if (callback.data === 'human') {
    await sendHumanPrompt(chatId, messageId);
    return;
  }

  if (!responses[callback.data]) return;

  await telegram('editMessageText', {
    chat_id: chatId,
    message_id: messageId,
    text: `${responses[callback.data]}\n\n¿Querés consultar otra cosa?`,
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Volver al menú', callback_data: 'menu' }],
        [{ text: 'Hablar con una persona', callback_data: 'human' }]
      ]
    }
  });
}

export default async function handler(request) {
  if (request.method !== 'POST') return new Response('Telegram bot online', { status: 200 });
  if (!botToken) return new Response('Missing TELEGRAM_BOT_TOKEN', { status: 500 });
  if (webhookSecret && request.headers.get('x-telegram-bot-api-secret-token') !== webhookSecret) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    const update = await request.json();
    if (update.message) await handleMessage(update.message);
    if (update.callback_query) await handleCallback(update.callback_query);
    return new Response('ok', { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response('Bot error', { status: 500 });
  }
}
