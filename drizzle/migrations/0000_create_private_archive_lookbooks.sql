CREATE TABLE public.custom_pieces (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), guest_id uuid NOT NULL, section text NOT NULL,
 brand text NOT NULL, era text NOT NULL, signature text NOT NULL, fit text NOT NULL,
 image_url text, colors text[] NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT custom_section_check CHECK (section IN ('2000s Hiphop','Older Brother Core','Modern Streetwear','Surfwear'))
);
GRANT ALL ON public.custom_pieces TO service_role;
ALTER TABLE public.custom_pieces ENABLE ROW LEVEL SECURITY;
CREATE INDEX custom_pieces_guest_created_idx ON public.custom_pieces (guest_id, created_at DESC);
CREATE TABLE public.saved_pieces (
 guest_id uuid NOT NULL, piece_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (guest_id, piece_id)
);
GRANT ALL ON public.saved_pieces TO service_role;
ALTER TABLE public.saved_pieces ENABLE ROW LEVEL SECURITY;