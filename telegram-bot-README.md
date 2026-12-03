# Bot de Telegram de Te Quiero Unic

El bot usa la API oficial de Telegram y no guarda el token dentro del código.

La versión permanente usa `netlify/functions/telegram-bot.mjs` y un webhook de Telegram. Así no depende de una ventana de PowerShell abierta.

## Alternativa gratuita: Cloudflare Workers

Si Netlify no permite desplegar por límites de cuenta, usá `cloudflare/telegram-worker.js` en Cloudflare Workers. El plan gratuito tiene un límite de 100.000 solicitudes diarias y sirve para mantener este webhook activo sin una computadora encendida.

1. En Cloudflare, creá un Worker desde el repositorio `tequierounica/tequierounic` y configurá como directorio raíz `cloudflare`.
2. Cloudflare leerá `cloudflare/wrangler.toml`. En **Settings → Variables and Secrets**, agregá como secretos `TELEGRAM_BOT_TOKEN` y `TELEGRAM_WEBHOOK_SECRET`.
3. Publicá el Worker y copiá su URL `https://...workers.dev`.
4. Configurá `TELEGRAM_WORKER_URL` con esa URL y ejecutá una sola vez `telegram-webhook-setup-cloudflare.mjs`.

El botón de la web ya apunta a `@TeQuieroUnicBot`, por lo que no necesita otro cambio.

## Probarlo en Windows

1. Instalar Node.js 18 o superior desde https://nodejs.org/.
2. Abrir PowerShell en esta carpeta.
3. Configurar el token nuevo solo para esa sesión:

   ```powershell
   $env:TELEGRAM_BOT_TOKEN="PEGAR_EL_TOKEN_NUEVO_AQUI"
   node telegram-bot.js
   ```

4. En Telegram abrir `@TeQuieroUnicBot`, tocar **Start** y probar las opciones.

El token es una contraseña: no lo subas al sitio, no lo publiques y no lo pegues en el chat.

## Activar la versión permanente en Netlify

1. En Netlify, agregá como variables privadas de producción `TELEGRAM_BOT_TOKEN` y `TELEGRAM_WEBHOOK_SECRET`.
2. Configurá `TELEGRAM_SITE_URL` localmente con la URL pública del sitio Netlify.
3. Ejecutá una vez:

   ```powershell
   $env:TELEGRAM_SITE_URL="https://TU-SITIO.netlify.app"
   $env:TELEGRAM_WEBHOOK_SECRET="una-clave-larga-y-privada"
   node telegram-webhook-setup.mjs
   ```

Telegram enviará los mensajes al webhook y Netlify ejecutará el bot sin que Telegram Web o PowerShell tengan que permanecer abiertos.

## Opciones incluidas

- Ver productos
- Consultar disponibilidad
- Pedidos personalizados
- Envíos y entregas
- Dónde estamos
- Hablar con una persona, que deriva a `@Tequierounic`

Para que responda permanentemente en producción, este proceso debe ejecutarse en un servidor o servicio de hosting que mantenga el bot activo.
