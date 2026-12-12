import nodemailer from 'nodemailer';
import { loadCommunityConfig } from '../routes/system.js';
import { createSupabaseClient } from './supabase.js';

async function sendReplyEmails(environment, post) {
  try {
    const { settings } = await loadCommunityConfig(environment);
    if ((settings.mailDriver || 'smtp') !== 'smtp' || !settings.mailFrom) return;

    const link = new URL(
      '/discussions/' + encodeURIComponent(post.discussion_id),
      environment.PUBLIC_SITE_URL,
    );
    if (!['https:', 'http:'].includes(link.protocol)) throw new Error('Invalid public site URL');

    const port = Number(environment.SMTP_PORT || 587);
    const secure = port === 465;
    const transport = nodemailer.createTransport({
      host: environment.SMTP_HOST,
      port,
      secure,
      requireTLS: !secure,
      auth: environment.SMTP_USER
        ? { user: environment.SMTP_USER, pass: environment.SMTP_PASSWORD }
        : undefined,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
    const supabase = createSupabaseClient({
      ...environment,
      SUPABASE_ANON_KEY: environment.SUPABASE_SERVICE_ROLE_KEY,
    });

    let afterId = null;
    while (true) {
      const { body: recipients } = await supabase.request(
        '/rest/v1/rpc/forum_reply_email_recipients',
        {
          method: 'POST',
          body: JSON.stringify({ target_post: post.id, after_id: afterId }),
          signal: AbortSignal.timeout(10000),
        },
      );
      if (!recipients.length) break;

      for (const recipient of recipients) {
        try {
          await transport.sendMail({
            from: settings.mailFrom,
            to: { name: '', address: recipient.email },
            subject: 'New reply: ' + recipient.title,
            text: recipient.message + '\n\n' + link.href,
          });
        } catch {
          console.error('Could not send discussion reply email', recipient.id);
        }
      }
      afterId = recipients.at(-1).id;
    }
  } catch {
    console.error('Could not process discussion reply emails', post?.id);
  }
}

export { sendReplyEmails };
