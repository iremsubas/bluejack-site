/* contact form: saves the message in the game's Supabase (supabase/support.sql in the bluejack repo).
   The key is the public one the game uses; it can send a message but not read any. */
const form = document.querySelector('.contact'), out = form.querySelector('[role=status]'), send = form.querySelector('button');
const TEXT = {
  en: {sending: 'Sending…', ok: "Thanks, we got your message.", reply: "Thanks, we got your message. We'll reply by email.",
    bad_message: 'Please write a few more words.', bad_email: "That email address doesn't look right.",
    too_many: 'Too many messages in a short time. Please try again in an hour.', fail: "Your message wasn't sent. Check your connection and try again."},
  tr: {sending: 'Gönderiliyor…', ok: 'Teşekkürler, mesajın bize ulaştı.', reply: 'Teşekkürler, mesajın bize ulaştı. E-postayla cevap vereceğiz.',
    bad_message: 'Lütfen birkaç kelime daha yaz.', bad_email: 'Bu e-posta adresi doğru görünmüyor.',
    too_many: 'Kısa sürede çok fazla mesaj geldi. Bir saat sonra tekrar dene.', fail: 'Mesajın gönderilemedi. Bağlantını kontrol edip tekrar dene.'}
}[document.documentElement.lang];

form.addEventListener('submit', async e => {
  e.preventDefault();
  const message = form.message.value.trim(), email = form.email.value.trim();
  if (form.website.value) { form.reset(); out.textContent = TEXT.ok; return; } /* hidden field: only bots fill it */
  send.disabled = true; out.textContent = TEXT.sending;
  let status = 'fail';
  try {
    const r = await fetch('https://klupoinzxoohrbyzwbdp.supabase.co/rest/v1/rpc/bj_send_support', {
      method: 'POST',
      headers: {apikey: 'sb_publishable_UpvPuek0xR25QOURXVvaPw_rZzTPd78', 'Content-Type': 'application/json'},
      body: JSON.stringify({p_message: message, p_email: email || null, p_lang: document.documentElement.lang})
    });
    if (r.ok) status = (await r.json()).status;
  } catch {}
  if (status === 'ok') form.reset();
  out.textContent = status === 'ok' && email ? TEXT.reply : TEXT[status] || TEXT.fail;
  send.disabled = false;
});
