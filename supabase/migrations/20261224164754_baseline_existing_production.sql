SET local check_function_bodies = off;

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE ALL ON SEQUENCES FROM "anon";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE ALL ON SEQUENCES FROM "authenticated";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE ALL ON SEQUENCES FROM "service_role";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE ALL ON FUNCTIONS FROM "anon";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE ALL ON FUNCTIONS FROM "authenticated";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE ALL ON FUNCTIONS FROM "service_role";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE ALL ON TABLES FROM "anon";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE ALL ON TABLES FROM "authenticated";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE ALL ON TABLES FROM "service_role";

CREATE TABLE "public"."bookings" (
  "id"              uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "conversation_id" uuid                     NOT NULL,
  "product_id"      text                     NOT NULL,
  "status"          text                     NOT NULL DEFAULT 'requested'::text,
  "deposit_thb"     integer,
  "pay_info"        text,
  "created_at"      timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "bookings_deposit_thb_check" CHECK ((deposit_thb > 0)),
  CONSTRAINT "bookings_pay_info_check" CHECK ((char_length(pay_info) <= 300)),
  CONSTRAINT "bookings_pkey" PRIMARY KEY (id),
  CONSTRAINT "bookings_status_check"
    CHECK ((status = ANY (ARRAY['requested'::text, 'awaiting_deposit'::text, 'slip_sent'::text, 'confirmed'::text, 'completed'::text, 'cancelled'::text])))
);

ALTER TABLE "public"."bookings"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."bookings" FROM "anon";

CREATE TABLE "public"."categories" (
  "slug"       text    NOT NULL,
  "name_th"    text    NOT NULL,
  "name_en"    text    NOT NULL,
  "sort_order" integer NOT NULL DEFAULT 0,
  CONSTRAINT "categories_pkey" PRIMARY KEY (slug)
);

ALTER TABLE "public"."categories"
  ENABLE ROW LEVEL SECURITY;

CREATE TABLE "public"."conversations" (
  "id"              uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "product_id"      text                     NOT NULL,
  "buyer_id"        uuid                     NOT NULL,
  "seller_id"       text                     NOT NULL,
  "last_message_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "conversations_pkey" PRIMARY KEY (id),
  CONSTRAINT "conversations_product_id_buyer_id_key" UNIQUE (product_id, buyer_id)
);

ALTER TABLE "public"."conversations"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."conversations" FROM "anon";

CREATE TABLE "public"."messages" (
  "id"              bigint                   GENERATED ALWAYS AS IDENTITY NOT NULL,
  "conversation_id" uuid                     NOT NULL,
  "body"            text                     NOT NULL DEFAULT ''::text,
  "image_path"      text,
  "is_system"       boolean                  NOT NULL DEFAULT false,
  "created_at"      timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "messages_body_check" CHECK ((char_length(body) <= 1000)),
  CONSTRAINT "messages_check" CHECK (((body <> ''::text) OR (image_path IS NOT NULL))),
  CONSTRAINT "messages_pkey" PRIMARY KEY (id),
  "sender_id"       uuid                     NOT NULL DEFAULT auth.uid()
);

ALTER TABLE "public"."messages"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."messages" FROM "anon";

CREATE TABLE "public"."products" (
  "id"            text    NOT NULL DEFAULT (gen_random_uuid())::text,
  "title"         text    NOT NULL,
  "brand"         text    NOT NULL,
  "category_slug" text    NOT NULL,
  "condition"     text    NOT NULL,
  "price_thb"     integer NOT NULL,
  "seller_id"     text    NOT NULL,
  "listed_at"     date    NOT NULL DEFAULT CURRENT_DATE,
  "image_url"     text,
  "status"        text    NOT NULL DEFAULT 'pending'::text,
  "image_path"    text,
  "availability"  text    NOT NULL DEFAULT 'available'::text,
  CONSTRAINT "products_availability_check" CHECK ((availability = ANY (ARRAY['available'::text, 'reserved'::text, 'sold'::text]))),
  CONSTRAINT "products_condition_check" CHECK ((condition = ANY (ARRAY['new'::text, 'excellent'::text, 'very_good'::text, 'good'::text]))),
  CONSTRAINT "products_pkey" PRIMARY KEY (id),
  CONSTRAINT "products_price_thb_check" CHECK ((price_thb > 0)),
  CONSTRAINT "products_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'active'::text, 'hidden'::text, 'sold'::text]))),
  CONSTRAINT "products_text_length"
    CHECK ((((char_length(title) >= 3) AND (char_length(title) <= 120)) AND ((char_length(brand) >= 1) AND (char_length(brand) <= 60)) AND (price_thb <= 100000000)))
);

ALTER TABLE "public"."products"
  ENABLE ROW LEVEL SECURITY;

CREATE TABLE "public"."sellers" (
  "id"           text    NOT NULL DEFAULT (gen_random_uuid())::text,
  "display_name" text    NOT NULL,
  "province"     text    NOT NULL,
  "joined_year"  integer NOT NULL DEFAULT (EXTRACT(year FROM now()))::integer,
  "is_verified"  boolean NOT NULL DEFAULT false,
  CONSTRAINT "sellers_pkey" PRIMARY KEY (id),
  CONSTRAINT "sellers_text_length"
    CHECK ((((char_length(display_name) >= 2) AND (char_length(display_name) <= 50)) AND ((char_length(province) >= 2) AND (char_length(province) <= 50))))
);

ALTER TABLE "public"."sellers"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."sellers" FROM "anon";

REVOKE ALL ON TABLE "public"."sellers" FROM "authenticated";

REVOKE ALL ON SEQUENCE "public"."messages_id_seq" FROM "anon";

REVOKE ALL ON SEQUENCE "public"."messages_id_seq" FROM "authenticated";

REVOKE ALL ON SEQUENCE "public"."messages_id_seq" FROM "service_role";

CREATE OR REPLACE FUNCTION public.booking_action (
  cid    uuid,
  act    text,
  amount integer DEFAULT NULL::integer,
  info   text    DEFAULT NULL::text,
  slip   text    DEFAULT NULL::text
)
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
declare
  me uuid := auth.uid();
  c public.conversations; b public.bookings; p public.products;
  is_buyer boolean; note text;
begin
  select * into c from public.conversations where id = cid;
  if me is null or c.id is null or (c.buyer_id <> me and c.seller_id <> me::text) then raise exception 'denied'; end if;
  is_buyer := c.buyer_id = me;
  select * into p from public.products where id = c.product_id for update;
  select * into b from public.bookings where conversation_id = cid
    and status in ('requested', 'awaiting_deposit', 'slip_sent', 'confirmed') for update;

  if act = 'request' and is_buyer and b.id is null and p.status = 'active' and p.availability = 'available' then
    insert into public.bookings (conversation_id, product_id) values (cid, c.product_id);
    note := 'ขอจองสินค้า';
  elsif act = 'accept' and not is_buyer and b.status = 'requested' and amount between 1 and p.price_thb
        and char_length(trim(coalesce(info, ''))) between 5 and 300 then
    update public.bookings set status = 'awaiting_deposit', deposit_thb = amount, pay_info = trim(info) where id = b.id;
    note := 'ร้านรับคำขอจอง มัดจำ ' || amount || ' บาท ดูช่องทางโอนด้านบน';
  elsif act = 'slip' and is_buyer and b.status = 'awaiting_deposit' and slip like cid::text || '/%' then
    update public.bookings set status = 'slip_sent' where id = b.id;
    note := 'ส่งสลิปมัดจำแล้ว';
  elsif act = 'confirm' and not is_buyer and b.status = 'slip_sent' and p.availability = 'available' then
    update public.bookings set status = 'confirmed' where id = b.id;
    update public.products set availability = 'reserved' where id = p.id;
    note := 'ร้านยืนยันรับมัดจำ จองสำเร็จ';
  elsif act = 'complete' and not is_buyer and b.status = 'confirmed' then
    update public.bookings set status = 'completed' where id = b.id;
    update public.products set availability = 'sold' where id = p.id;
    note := 'ปิดการขายแล้ว';
  elsif act = 'cancel' and b.id is not null and (not is_buyer or b.status in ('requested', 'awaiting_deposit')) then
    update public.bookings set status = 'cancelled' where id = b.id;
    if b.status = 'confirmed' and p.availability = 'reserved' then
      update public.products set availability = 'available' where id = p.id;
    end if;
    note := case when is_buyer then 'ผู้ซื้อยกเลิกการจอง' else 'ร้านยกเลิกการจอง' end;
  else
    raise exception 'not_allowed';
  end if;

  insert into public.messages (conversation_id, sender_id, body, image_path, is_system)
  values (cid, me, note, case when act = 'slip' then slip end, true);
end $function$;

REVOKE ALL ON FUNCTION "public"."booking_action"(uuid, text, integer, text, text) FROM PUBLIC, "anon", "service_role";

CREATE OR REPLACE FUNCTION public.chat_image_count (
  cid text
)
  RETURNS bigint
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
  select count(*) from storage.objects where bucket_id = 'chat-images' and name like cid || '/%'
$function$;

REVOKE ALL ON FUNCTION "public"."chat_image_count"(text) FROM PUBLIC, "anon", "service_role";

CREATE OR REPLACE FUNCTION public.chatted_about (
  pid text
)
  RETURNS boolean
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
  select exists (select 1 from public.conversations c where c.product_id = pid and c.buyer_id = (select auth.uid()))
$function$;

REVOKE ALL ON FUNCTION "public"."chatted_about"(text) FROM PUBLIC, "anon", "service_role";

CREATE OR REPLACE FUNCTION public.in_conversation (
  cid text
)
  RETURNS boolean
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
  select exists (select 1 from public.conversations c where c.id::text = cid
    and (c.buyer_id = (select auth.uid()) or c.seller_id = (select auth.uid())::text))
$function$;

REVOKE ALL ON FUNCTION "public"."in_conversation"(text) FROM PUBLIC, "anon", "service_role";

CREATE OR REPLACE FUNCTION public.limit_pending_products()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SET search_path TO ''
  AS $function$
begin
  if (select count(*) from public.products p where p.seller_id = new.seller_id and p.status = 'pending') >= 10 then
    raise exception 'pending_limit';
  end if;
  return new;
end $function$;

REVOKE ALL ON FUNCTION "public"."limit_pending_products"() FROM "anon", "authenticated", "service_role";

CREATE OR REPLACE FUNCTION public.my_image_count()
  RETURNS bigint
  LANGUAGE sql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
  select count(*) from storage.objects
  where bucket_id = 'product-images' and name like (select auth.uid())::text || '/%'
$function$;

REVOKE ALL ON FUNCTION "public"."my_image_count"() FROM PUBLIC, "anon", "service_role";

CREATE OR REPLACE FUNCTION public.on_new_message()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
begin
  if (select count(*) from public.messages m where m.sender_id = new.sender_id and m.created_at > now() - interval '1 minute') >= 20 then
    raise exception 'too_fast';
  end if;
  update public.conversations set last_message_at = now() where id = new.conversation_id;
  return new;
end $function$;

REVOKE ALL ON FUNCTION "public"."on_new_message"() FROM "anon", "authenticated", "service_role";

CREATE OR REPLACE FUNCTION public.review_edited_product()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SET search_path TO ''
  AS $function$
begin
  if current_user = 'authenticated' and
     (new.title, new.brand, new.category_slug, new.condition, new.price_thb, new.image_path)
     is distinct from
     (old.title, old.brand, old.category_slug, old.condition, old.price_thb, old.image_path) then
    new.status := 'pending';
  end if;
  return new;
end $function$;

REVOKE ALL ON FUNCTION "public"."review_edited_product"() FROM "anon", "authenticated", "service_role";

CREATE OR REPLACE FUNCTION public.start_chat (
  pid text
)
  RETURNS uuid
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
declare me uuid := auth.uid(); seller text; cid uuid;
begin
  if me is null then raise exception 'login'; end if;
  select id into cid from public.conversations where product_id = pid and buyer_id = me;
  if cid is not null then return cid; end if;
  select seller_id into seller from public.products where id = pid and status = 'active';
  if seller is null then raise exception 'not_found'; end if;
  if seller = me::text then raise exception 'own_product'; end if;
  if seller !~ '^[0-9a-f-]{36}$' then raise exception 'demo_seller'; end if;
  insert into public.conversations (product_id, buyer_id, seller_id) values (pid, me, seller)
    on conflict (product_id, buyer_id) do update set product_id = excluded.product_id returning id into cid;
  return cid;
end $function$;

REVOKE ALL ON FUNCTION "public"."start_chat"(text) FROM PUBLIC, "anon", "service_role";

ALTER TABLE "public"."bookings"
  ADD CONSTRAINT "bookings_conversation_id_fkey" FOREIGN KEY (conversation_id) REFERENCES public.conversations(id) ON DELETE CASCADE;

ALTER TABLE "public"."messages"
  ADD CONSTRAINT "messages_conversation_id_fkey" FOREIGN KEY (conversation_id) REFERENCES public.conversations(id) ON DELETE CASCADE;

ALTER TABLE "public"."products"
  ADD CONSTRAINT "products_category_slug_fkey" FOREIGN KEY (category_slug) REFERENCES public.categories(slug);

ALTER TABLE "public"."bookings"
  ADD CONSTRAINT "bookings_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;

ALTER TABLE "public"."conversations"
  ADD CONSTRAINT "conversations_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;

ALTER TABLE "public"."conversations"
  ADD CONSTRAINT "conversations_seller_id_fkey" FOREIGN KEY (seller_id) REFERENCES public.sellers(id);

ALTER TABLE "public"."products"
  ADD CONSTRAINT "products_seller_id_fkey" FOREIGN KEY (seller_id) REFERENCES public.sellers(id);

CREATE INDEX messages_conversation ON public.messages USING btree (conversation_id, id);

CREATE UNIQUE INDEX one_confirmed_booking ON public.bookings USING btree (product_id)
  WHERE (status = 'confirmed'::text);

CREATE UNIQUE INDEX one_open_booking ON public.bookings USING btree (conversation_id)
  WHERE (status = ANY (ARRAY['requested'::text, 'awaiting_deposit'::text, 'slip_sent'::text, 'confirmed'::text]));

CREATE TRIGGER on_new_message
  BEFORE INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.on_new_message();

CREATE TRIGGER limit_pending_products
  BEFORE INSERT ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.limit_pending_products();

CREATE TRIGGER review_edited_product
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.review_edited_product();

CREATE POLICY "read own bookings" ON "public"."bookings"
  FOR SELECT
  TO "authenticated"
  USING (public.in_conversation((conversation_id)::text));

CREATE POLICY "read categories" ON "public"."categories"
  FOR SELECT
  TO "anon", "authenticated"
  USING (true);

CREATE POLICY "read own conversations" ON "public"."conversations"
  FOR SELECT
  TO "authenticated"
  USING (((buyer_id = ( SELECT auth.uid() AS uid)) OR (seller_id = (( SELECT auth.uid() AS uid))::text)));

CREATE POLICY "read own messages" ON "public"."messages"
  FOR SELECT
  TO "authenticated"
  USING (public.in_conversation((conversation_id)::text));

CREATE POLICY "create own product" ON "public"."products"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (((seller_id = (( SELECT auth.uid() AS uid))::text) AND (status = 'pending'::text) AND (image_path ~~ ((( SELECT auth.uid() AS uid))::text || '/%'::text))));

CREATE POLICY "read active products" ON "public"."products"
  FOR SELECT
  TO "anon", "authenticated"
  USING ((status = 'active'::text));

CREATE POLICY "read chatted products" ON "public"."products"
  FOR SELECT
  TO "authenticated"
  USING (public.chatted_about(id));

CREATE POLICY "read own products" ON "public"."products"
  FOR SELECT
  TO "authenticated"
  USING ((seller_id = (( SELECT auth.uid() AS uid))::text));

CREATE POLICY "update own product" ON "public"."products"
  FOR UPDATE
  TO "authenticated"
  USING ((seller_id = (( SELECT auth.uid() AS uid))::text))
  WITH CHECK (((seller_id = (( SELECT auth.uid() AS uid))::text) AND ((image_path IS NULL) OR (image_path ~~ ((( SELECT auth.uid() AS uid))::text || '/%'::text)))));

CREATE POLICY "create own seller" ON "public"."sellers"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((id = (( SELECT auth.uid() AS uid))::text));

CREATE POLICY "read sellers" ON "public"."sellers"
  FOR SELECT
  TO "anon", "authenticated"
  USING (true);

CREATE POLICY "read chat images" ON "storage"."objects"
  FOR SELECT
  TO "authenticated"
  USING (((bucket_id = 'chat-images'::text) AND public.in_conversation((storage.foldername(name))[1])));

CREATE POLICY "upload chat images" ON "storage"."objects"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (((bucket_id = 'chat-images'::text) AND public.in_conversation((storage.foldername(name))[1]) AND (public.chat_image_count((storage.foldername(name))[1]) < 60)));

CREATE POLICY "upload own product images" ON "storage"."objects"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (((bucket_id = 'product-images'::text) AND ((storage.foldername(name))[1] = (( SELECT auth.uid() AS uid))::text) AND (public.my_image_count() < 30)));

GRANT EXECUTE ON FUNCTION "public"."booking_action"(uuid, text, integer, text, text) TO "authenticated";

REVOKE ALL ON FUNCTION "public"."booking_action"(uuid, text, integer, text, text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."booking_action"(uuid, text, integer, text, text) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."chat_image_count"(text) TO "authenticated";

REVOKE ALL ON FUNCTION "public"."chat_image_count"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."chat_image_count"(text) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."chatted_about"(text) TO "authenticated";

REVOKE ALL ON FUNCTION "public"."chatted_about"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."chatted_about"(text) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."in_conversation"(text) TO "authenticated";

REVOKE ALL ON FUNCTION "public"."in_conversation"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."in_conversation"(text) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."limit_pending_products"() TO PUBLIC;

REVOKE ALL ON FUNCTION "public"."limit_pending_products"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."limit_pending_products"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."my_image_count"() TO "authenticated";

REVOKE ALL ON FUNCTION "public"."my_image_count"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."my_image_count"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."on_new_message"() TO PUBLIC;

REVOKE ALL ON FUNCTION "public"."on_new_message"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."on_new_message"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."review_edited_product"() TO PUBLIC;

REVOKE ALL ON FUNCTION "public"."review_edited_product"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."review_edited_product"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."start_chat"(text) TO "authenticated";

REVOKE ALL ON FUNCTION "public"."start_chat"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."start_chat"(text) TO "postgres";

REVOKE ALL ON TABLE "public"."bookings" FROM "authenticated";

GRANT SELECT ON TABLE "public"."bookings" TO "authenticated";

REVOKE ALL ON TABLE "public"."bookings" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."bookings" TO "postgres";

REVOKE ALL ON TABLE "public"."bookings" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."bookings" TO "service_role";

REVOKE ALL ON TABLE "public"."categories" FROM "anon";

GRANT SELECT ON TABLE "public"."categories" TO "anon";

REVOKE ALL ON TABLE "public"."categories" FROM "authenticated";

GRANT SELECT ON TABLE "public"."categories" TO "authenticated";

REVOKE ALL ON TABLE "public"."categories" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."categories" TO "postgres";

REVOKE ALL ON TABLE "public"."categories" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."categories" TO "service_role";

REVOKE ALL ON TABLE "public"."conversations" FROM "authenticated";

GRANT SELECT ON TABLE "public"."conversations" TO "authenticated";

REVOKE ALL ON TABLE "public"."conversations" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."conversations" TO "postgres";

REVOKE ALL ON TABLE "public"."conversations" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."conversations" TO "service_role";

REVOKE ALL ON TABLE "public"."messages" FROM "authenticated";

REVOKE ALL ("body") ON TABLE "public"."messages" FROM "authenticated";

GRANT INSERT ("body") ON TABLE "public"."messages" TO "authenticated";

REVOKE ALL ("conversation_id") ON TABLE "public"."messages" FROM "authenticated";

GRANT INSERT ("conversation_id") ON TABLE "public"."messages" TO "authenticated";

REVOKE ALL ("image_path") ON TABLE "public"."messages" FROM "authenticated";

GRANT INSERT ("image_path") ON TABLE "public"."messages" TO "authenticated";

GRANT SELECT ON TABLE "public"."messages" TO "authenticated";

REVOKE ALL ON TABLE "public"."messages" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."messages" TO "postgres";

REVOKE ALL ON TABLE "public"."messages" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."messages" TO "service_role";

REVOKE ALL ON TABLE "public"."products" FROM "anon";

GRANT SELECT ON TABLE "public"."products" TO "anon";

REVOKE ALL ON TABLE "public"."products" FROM "authenticated";

REVOKE ALL ("availability") ON TABLE "public"."products" FROM "authenticated";

GRANT UPDATE ("availability") ON TABLE "public"."products" TO "authenticated";

REVOKE ALL ("brand") ON TABLE "public"."products" FROM "authenticated";

GRANT INSERT ("brand"), UPDATE ("brand") ON TABLE "public"."products" TO "authenticated";

REVOKE ALL ("category_slug") ON TABLE "public"."products" FROM "authenticated";

GRANT INSERT ("category_slug"), UPDATE ("category_slug") ON TABLE "public"."products" TO "authenticated";

REVOKE ALL ("condition") ON TABLE "public"."products" FROM "authenticated";

GRANT INSERT ("condition"), UPDATE ("condition") ON TABLE "public"."products" TO "authenticated";

REVOKE ALL ("image_path") ON TABLE "public"."products" FROM "authenticated";

GRANT INSERT ("image_path"), UPDATE ("image_path") ON TABLE "public"."products" TO "authenticated";

REVOKE ALL ("price_thb") ON TABLE "public"."products" FROM "authenticated";

GRANT INSERT ("price_thb"), UPDATE ("price_thb") ON TABLE "public"."products" TO "authenticated";

REVOKE ALL ("seller_id") ON TABLE "public"."products" FROM "authenticated";

GRANT INSERT ("seller_id") ON TABLE "public"."products" TO "authenticated";

REVOKE ALL ("title") ON TABLE "public"."products" FROM "authenticated";

GRANT INSERT ("title"), UPDATE ("title") ON TABLE "public"."products" TO "authenticated";

GRANT SELECT ON TABLE "public"."products" TO "authenticated";

REVOKE ALL ON TABLE "public"."products" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."products" TO "postgres";

REVOKE ALL ON TABLE "public"."products" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."products" TO "service_role";

REVOKE ALL ("display_name") ON TABLE "public"."sellers" FROM "anon";

GRANT SELECT ("display_name") ON TABLE "public"."sellers" TO "anon";

REVOKE ALL ("id") ON TABLE "public"."sellers" FROM "anon";

GRANT SELECT ("id") ON TABLE "public"."sellers" TO "anon";

REVOKE ALL ("is_verified") ON TABLE "public"."sellers" FROM "anon";

GRANT SELECT ("is_verified") ON TABLE "public"."sellers" TO "anon";

REVOKE ALL ("joined_year") ON TABLE "public"."sellers" FROM "anon";

GRANT SELECT ("joined_year") ON TABLE "public"."sellers" TO "anon";

REVOKE ALL ("province") ON TABLE "public"."sellers" FROM "anon";

GRANT SELECT ("province") ON TABLE "public"."sellers" TO "anon";

REVOKE ALL ("display_name") ON TABLE "public"."sellers" FROM "authenticated";

GRANT INSERT ("display_name"), SELECT ("display_name") ON TABLE "public"."sellers" TO "authenticated";

REVOKE ALL ("id") ON TABLE "public"."sellers" FROM "authenticated";

GRANT INSERT ("id"), SELECT ("id") ON TABLE "public"."sellers" TO "authenticated";

REVOKE ALL ("is_verified") ON TABLE "public"."sellers" FROM "authenticated";

GRANT SELECT ("is_verified") ON TABLE "public"."sellers" TO "authenticated";

REVOKE ALL ("joined_year") ON TABLE "public"."sellers" FROM "authenticated";

GRANT SELECT ("joined_year") ON TABLE "public"."sellers" TO "authenticated";

REVOKE ALL ("province") ON TABLE "public"."sellers" FROM "authenticated";

GRANT INSERT ("province"), SELECT ("province") ON TABLE "public"."sellers" TO "authenticated";

REVOKE ALL ON TABLE "public"."sellers" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."sellers" TO "postgres";

REVOKE ALL ON TABLE "public"."sellers" FROM "service_role";

GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLE "public"."sellers" TO "service_role";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLES TO "anon";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLES TO "authenticated";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLES TO "service_role";

CREATE POLICY "send message" ON "public"."messages"
  FOR INSERT
  TO "authenticated"
  WITH
    CHECK
    (((sender_id = ( SELECT auth.uid() AS uid)) AND public.in_conversation((conversation_id)::text) AND ((image_path IS NULL) OR (image_path ~~ ((conversation_id)::text ||
    '/%'::text)))));

