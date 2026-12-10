import { describe, expect, it } from 'vitest';
import { filterPieces, pieces, sections } from '@/lib/archive';
describe('archive scope', () => {
  it('ships only the nine requested brands in order', () => expect(pieces.map(p=>p.brand)).toEqual(['Ecko Unltd','Southpole','JNCO','Affliction','Tapout','Bape','Chrome Hearts','Stussy','Billabong']));
  it('has only the four requested sections', () => expect(sections).toEqual(['2000s Hiphop','Older Brother Core','Modern Streetwear','Surfwear']));
  it('filters Modern Streetwear to its three brands', () => expect(filterPieces(pieces,'Modern Streetwear','').map(p=>p.brand)).toEqual(['Bape','Chrome Hearts','Stussy']));
});
