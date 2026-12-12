create index if not exists forum_notifications_reply_post_idx
  on public.forum_notifications (post_id, id) where type = 'reply';

create or replace function public.forum_reply_email_recipients(target_post uuid, after_id uuid)
returns table (id uuid, email text, message text, title text)
language sql stable security definer set search_path = ''
as $$
  select n.id, u.email::text, n.message, d.title
  from public.forum_notifications n
  join auth.users u on u.id = n.user_id
  join public.forum_discussions d on d.id = n.discussion_id
  where n.post_id = target_post and n.type = 'reply'
    and (after_id is null or n.id > after_id)
    and u.email is not null and u.email_confirmed_at is not null
  order by n.id
  limit 100;
$$;

revoke all on function public.forum_reply_email_recipients(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.forum_reply_email_recipients(uuid, uuid) to service_role;
