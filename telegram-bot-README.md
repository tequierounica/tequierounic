# Bot de Telegram de Te Quiero Unic

El bot usa la API oficial de Telegram y no guarda el token dentro del código.

La versión permanente usa `netlify/functions/telegram-bot.mjs` y un webhook de Telegram. Así no depende de una ventana de PowerShell abierta.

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
