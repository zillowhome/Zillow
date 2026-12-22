-- Secure customer and guest conversation creation
DROP POLICY IF EXISTS "chat_conv_insert" ON public.chat_conversations;

CREATE POLICY "chat_conv_insert" ON public.chat_conversations
FOR INSERT TO anon, authenticated
WITH CHECK (
  (auth.uid() IS NULL AND user_id IS NULL)
  OR
  (auth.uid() IS NOT NULL AND user_id = auth.uid())
);

-- Automatically update conversation activity when a message is sent
CREATE OR REPLACE FUNCTION public.touch_chat_conversation_on_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  UPDATE public.chat_conversations
  SET last_message_at = NEW.created_at
  WHERE id = NEW.conversation_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS chat_message_touch_conversation
ON public.chat_messages;

CREATE TRIGGER chat_message_touch_conversation
AFTER INSERT ON public.chat_messages
FOR EACH ROW
EXECUTE FUNCTION public.touch_chat_conversation_on_message();
