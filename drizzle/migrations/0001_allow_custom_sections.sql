ALTER TABLE public.custom_pieces DROP CONSTRAINT custom_section_check;
ALTER TABLE public.custom_pieces ADD CONSTRAINT custom_section_length CHECK (char_length(section) BETWEEN 1 AND 60);