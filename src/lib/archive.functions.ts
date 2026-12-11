import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { pieces, submissionSchema, type Piece, type Section } from './archive';

const guestKey=z.string().uuid();
// The guest key is a random browser-held bearer token; every query below is scoped to it.
export const readCollection=createServerFn({method:'POST'}).inputValidator(z.object({guest:guestKey})).handler(async ({data}) => {
 const guest=data.guest;
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const [custom,saved]=await Promise.all([
  supabaseAdmin.from('custom_pieces').select('id,brand,section,era,signature,fit,image_url,colors').eq('guest_id',guest).order('created_at',{ascending:true}).limit(100),
  supabaseAdmin.from('saved_pieces').select('piece_id').eq('guest_id',guest).order('created_at',{ascending:true}).limit(109),
 ]);
 if (custom.error || saved.error) throw new Error('Your collection could not be loaded. Please try again.');
 const customPieces:Piece[]=(custom.data??[]).map(p=>({id:p.id,brand:p.brand,section:p.section as Section,era:p.era,signature:p.signature,fit:p.fit,image:p.image_url,colors:p.colors,custom:true}));
 return {custom:customPieces,saved:(saved.data??[]).map(p=>p.piece_id)};
});
export const setSaved=createServerFn({method:'POST'}).inputValidator(z.object({guest:guestKey,id:z.string().max(80),saved:z.boolean()})).handler(async({data})=>{
 const guest=data.guest;
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 if (!pieces.some(p=>p.id===data.id)) {
  const {data:owned}=await supabaseAdmin.from('custom_pieces').select('id').eq('guest_id',guest).eq('id',data.id).maybeSingle();
  if (!owned) throw new Error('Piece not found.');
 }
 const result=data.saved ? await supabaseAdmin.from('saved_pieces').upsert({guest_id:guest,piece_id:data.id},{onConflict:'guest_id,piece_id'}) : await supabaseAdmin.from('saved_pieces').delete().eq('guest_id',guest).eq('piece_id',data.id);
 if(result.error) throw new Error('This piece could not be saved. Please try again.');
 return {ok:true};
});
export const submitPiece=createServerFn({method:'POST'}).inputValidator(submissionSchema.extend({guest:guestKey})).handler(async({data})=>{
 const guest=data.guest;
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {count,error:countError}=await supabaseAdmin.from('custom_pieces').select('id',{count:'exact',head:true}).eq('guest_id',guest);
 if(countError || (count??0)>=100) throw new Error('Your collection is full or unavailable. Please try again later.');
 const {error}=await supabaseAdmin.from('custom_pieces').insert({guest_id:guest,brand:data.brand,section:data.section,era:data.era,signature:data.signature,fit:data.fit,image_url:data.image||null,colors:['ink','stone']});
 if(error) throw new Error('Your piece could not be submitted. Please try again.');
 return {ok:true};
});
