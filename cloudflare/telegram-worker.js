const humanContactUrl = 'https://t.me/Tequierounic';
const websiteOrigins = new Set(['https://tequierounic.com.ar', 'https://www.tequierounic.com.ar']);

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

const answers = {
  products: 'Hacemos productos textiles hechos a mano: neceseres, bolsos, almohadones materos, pantuflas y otros accesorios para disfrutar y regalar.',
  availability: 'Para consultar disponibilidad, escribinos el nombre del producto que te interesa. También podés enviarnos una foto o contarnos qué estás buscando.',
  custom: 'Sí, hacemos pedidos personalizados. Contanos qué producto imaginás, qué colores o telas preferís y para cuándo lo necesitás.',
  shipping: 'Coordinamos la entrega o el envío según la localidad. Escribinos desde qué zona nos contactás y te indicamos la alternativa disponible.',
  location: 'Estamos en Villa Adelina, San Isidro, Buenos Aires. La atención se coordina previamente por mensaje.'
};

async function telegram(method, body, env) {
  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });
  const result = await response.json();
  if (!result.ok) throw new Error(`${method}: ${result.description}`);
  return result.result;
}

async function supabaseInsertContact(record, env) {
  const response = await fetch(`${env.SUPABASE_URL}/rest/v1/contact_requests`, {
    method: 'POST',
    headers: {
      apikey: env.SUPABASE_SECRET_KEY,
      authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`,
      'content-type': 'application/json',
      Prefer: 'return=minimal'
    },
    body: JSON.stringify(record)
  });
  if (!response.ok) {
    console.error('Supabase insert failed', response.status);
    throw new Error('Supabase insert failed');
  }
}

async function supabaseMarkContact(id, field, value, env) {
  const response = await fetch(
    `${env.SUPABASE_URL}/rest/v1/contact_requests?id=eq.${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      headers: {
        apikey: env.SUPABASE_SECRET_KEY,
        authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`,
        'content-type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({ [field]: value })
    }
  );
  if (!response.ok) console.error('Supabase status update failed', response.status);
}

async function sendContactEmail({ name, phone, email, text }, env) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      from: env.RESEND_FROM_EMAIL,
      to: ['tequierounic@gmail.com'],
      reply_to: email,
      subject: `Nueva consulta de ${name} desde Te Quiero Unic`,
      text: `Nombre: ${name}\nTeléfono: ${phone}\nEmail: ${email}\n\nConsulta:\n${text}`
    })
  });
  if (!response.ok) {
    console.error('Email delivery failed', response.status);
    throw new Error('Email delivery failed');
  }
}

async function sendMenu(chatId, env, messageId) {
  const payload = {
    chat_id: chatId,
    text: '¡Hola! Somos Te Quiero Unic 🌿\n\n¿En qué podemos ayudarte?',
    reply_markup: menuKeyboard
  };
  return messageId
    ? telegram('editMessageText', { ...payload, message_id: messageId }, env)
    : telegram('sendMessage', payload, env);
}

async function sendHumanPrompt(chatId, env, messageId) {
  const payload = {
    chat_id: chatId,
    text: 'Hola, soy María, la asistente virtual de Te Quiero Unic 🌿\n\nDejá acá tu consulta y la recibiré en el Telegram de Te Quiero Unic para responderte a la brevedad.',
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Escribir a Te Quiero Unic', url: humanContactUrl }],
        [{ text: 'Volver al menú', callback_data: 'menu' }]
      ]
    }
  };
  return messageId
    ? telegram('editMessageText', { ...payload, message_id: messageId }, env)
    : telegram('sendMessage', payload, env);
}

async function notifyOwner(message, env) {
  if (!env.TELEGRAM_OWNER_CHAT_ID) return false;
  const from = message.from || {};
  const name = [from.first_name, from.last_name].filter(Boolean).join(' ') || 'Sin nombre';
  const username = from.username ? `@${from.username}` : 'sin usuario público';
  const text = message.text?.trim() || '(mensaje sin texto)';
  await telegram('sendMessage', {
    chat_id: env.TELEGRAM_OWNER_CHAT_ID,
    text: `💬 Nueva consulta desde Te Quiero Unic\n\nNombre: ${name}\nUsuario: ${username}\n\nMensaje:\n${text}`
  }, env);
  return true;
}

async function handleWebsiteContact(request, env) {
  const origin = request.headers.get('origin');
  const headers = {
    'content-type': 'application/json',
    'access-control-allow-origin': origin && websiteOrigins.has(origin) ? origin : 'https://tequierounic.com.ar',
    'access-control-allow-headers': 'content-type',
    'access-control-allow-methods': 'POST, OPTIONS'
  };
  if (request.method === 'OPTIONS') return new Response(null, { headers });
  if (request.method !== 'POST') return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), { status: 405, headers });
  if (!origin || !websiteOrigins.has(origin)) return new Response(JSON.stringify({ ok: false, error: 'Origin not allowed' }), { status: 403, headers });
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_OWNER_CHAT_ID || !env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) {
    return new Response(JSON.stringify({ ok: false, error: 'Contact storage is not configured' }), { status: 500, headers });
  }
  let data;
  try {
    data = await request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid request' }), { status: 400, headers });
  }

  const name = String(data.name || '').trim().slice(0, 100);
  const phone = String(data.phone || '').trim().slice(0, 40);
  const email = String(data.email || '').trim().toLowerCase().slice(0, 254);
  const text = String(data.message || '').trim().slice(0, 2000);
  const channel = String(data.channel || '').trim().toLowerCase();
  const consent = data.consent === true;

  if (name.length < 2 || phone.length < 7 || text.length < 1) {
    return new Response(JSON.stringify({ ok: false, error: 'Name, phone and message are required' }), { status: 400, headers });
  }
  if (!/^[0-9+() .-]{7,40}$/.test(phone)) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid phone' }), { status: 400, headers });
  }
  if (!['email', 'telegram'].includes(channel)) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid channel' }), { status: 400, headers });
  }
  if (channel === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return new Response(JSON.stringify({ ok: false, error: 'A valid email is required' }), { status: 400, headers });
  }
  if (!consent) {
    return new Response(JSON.stringify({ ok: false, error: 'Consent is required' }), { status: 400, headers });
  }
  if (channel === 'email' && (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL)) {
    return new Response(JSON.stringify({ ok: false, error: 'Email delivery is not configured' }), { status: 500, headers });
  }

  const id = crypto.randomUUID();
  try {
    await supabaseInsertContact({
      id,
      name,
      phone,
      email: email || null,
      message: text,
      channel,
      consent_at: new Date().toISOString(),
      source: 'website'
    }, env);

    if (channel === 'email') {
      await sendContactEmail({ name, phone, email, text }, env);
      await supabaseMarkContact(id, 'email_sent_at', new Date().toISOString(), env);
    } else {
      await telegram('sendMessage', {
        chat_id: env.TELEGRAM_OWNER_CHAT_ID,
        text: `🌐 Nueva consulta desde la página web\n\nCanal elegido: ${channel}\nNombre: ${name}\nTeléfono: ${phone}\n\nMensaje:\n${text}`
      }, env);
      await supabaseMarkContact(id, 'telegram_sent_at', new Date().toISOString(), env);
    }
    return new Response(JSON.stringify({ ok: true, stored: true }), { headers });
  } catch (error) {
    console.error('Website contact failed', error);
    return new Response(JSON.stringify({ ok: false, error: 'Could not store contact' }), { status: 500, headers });
  }
}

async function handleMessage(message, env) {
  const text = message.text?.trim();
  if (!text) return;
  if (/^\/start(?:@\w+)?$/i.test(text)) {
    await sendMenu(message.chat.id, env);
    return;
  }
  if (/contact(ar|o)|persona|asesor|consulta/i.test(text)) {
    await sendHumanPrompt(message.chat.id, env);
    return;
  }
  const notified = await notifyOwner(message, env);
  await telegram('sendMessage', {
    chat_id: message.chat.id,
    text: notified
      ? '¡Gracias! Recibimos tu consulta y María se pondrá en contacto con vos a la brevedad. 🌿'
      : 'Recibimos tu consulta. Estamos terminando de configurar la atención personalizada; por favor intentá nuevamente en unos minutos.'
  }, env);
}

async function handleCallback(callback, env) {
  await telegram('answerCallbackQuery', { callback_query_id: callback.id }, env);
  const chatId = callback.message.chat.id;
  const messageId = callback.message.message_id;

  if (callback.data === 'menu') {
    await sendMenu(chatId, env, messageId);
    return;
  }
  if (callback.data === 'human') {
    await sendHumanPrompt(chatId, env, messageId);
    return;
  }
  if (!answers[callback.data]) return;

  await telegram('editMessageText', {
    chat_id: chatId,
    message_id: messageId,
    text: `${answers[callback.data]}\n\n¿Querés consultar otra cosa?`,
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Volver al menú', callback_data: 'menu' }],
        [{ text: 'Hablar con una persona', callback_data: 'human' }]
      ]
    }
  }, env);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/contact') return handleWebsiteContact(request, env);
    if (request.method === 'GET') return new Response('Te Quiero Unic Telegram Worker online');
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
    if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_WEBHOOK_SECRET) {
      return new Response('Worker secrets are not configured', { status: 500 });
    }
    if (request.headers.get('x-telegram-bot-api-secret-token') !== env.TELEGRAM_WEBHOOK_SECRET) {
      return new Response('Unauthorized', { status: 401 });
    }

    try {
      const update = await request.json();
      if (update.message) await handleMessage(update.message, env);
      if (update.callback_query) await handleCallback(update.callback_query, env);
      return new Response('ok');
    } catch (error) {
      console.error(error);
      return new Response('Bot error', { status: 500 });
    }
  }
};
