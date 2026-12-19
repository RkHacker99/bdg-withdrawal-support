
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return reply(405, { error: 'Method not allowed' });
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return reply(400, { error: 'Invalid request body.' });
  }

  const {
    action, orderId, gameVerificationCode,
    imageBase64, imageMime, imageName
  } = body;

  const cleanOrder = typeof orderId === 'string'
    ? orderId.trim().slice(0, 80) : '';

  if (!cleanOrder) {
    return reply(400, { error: 'Please provide a valid Order ID.' });
  }

  if (action === 'submit' &&
      (typeof gameVerificationCode !== 'string' ||
       !gameVerificationCode.trim() ||
       gameVerificationCode.trim().length > 80)) {
    return reply(400, {
      error: 'Please provide a valid Game Verification Code.'
    });
  }

  if (action !== 'started' && action !== 'submit') {
    return reply(400, { error: 'Invalid request action.' });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return reply(500, {
      error: 'Telegram notification is not configured.'
    });
  }

  const api = `https://api.telegram.org/bot${token}`;

  try {
    if (action === 'started') {
      if (
        typeof imageBase64 !== 'string' ||
        imageBase64.length > 4200000 ||
        !['image/jpeg', 'image/png', 'image/webp'].includes(imageMime)
      ) {
        return reply(400, { error: 'Invalid image.' });
      }

      const bytes = Buffer.from(imageBase64, 'base64');

      if (!bytes.length || bytes.length > 3 * 1024 * 1024) {
        return reply(400, { error: 'Image must be smaller than 3 MB.' });
      }

      const form = new FormData();
      form.append('chat_id', chatId);
      form.append(
        'caption',
        `Support request started\nOrder ID: ${cleanOrder}`
      );
      form.append(
        'photo',
        new Blob([bytes], { type: imageMime }),
        'withdrawal.jpg'
      );

      const tg = await fetch(`${api}/sendPhoto`, {
        method: 'POST',
        body: form
      });

      const result = await tg.json().catch(() => ({}));

      if (!tg.ok || !result.ok) {
        return reply(502, { error: 'Telegram notification failed.' });
      }

      return reply(200, { ok: true });
    }

    const message =
      `Support reference submitted\n` +
      `Order ID: ${cleanOrder}\n` +
      `Game Verification Code: ${gameVerificationCode.trim().slice(0, 80)}`;

    const tg = await fetch(`${api}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: message })
    });

    const result = await tg.json().catch(() => ({}));

    if (!tg.ok || !result.ok) {
      return reply(502, { error: 'Telegram notification failed.' });
    }

    return reply(200, { ok: true });

  } catch {
    return reply(502, { error: 'Could not contact Telegram.' });
  }
};

function reply(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  };
}
