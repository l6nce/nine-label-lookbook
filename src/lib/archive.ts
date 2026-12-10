import ecko from '@/assets/ecko.png.asset.json';
import southpole from '@/assets/southpole.jpg.asset.json';
import jnco from '@/assets/jnco.jpg.asset.json';
import affliction from '@/assets/affliction.jpg.asset.json';
import tapout from '@/assets/tapout.jpg.asset.json';
import bape from '@/assets/bape.jpg.asset.json';
import chrome from '@/assets/chrome-hearts.jpg.asset.json';
import stussy from '@/assets/stussy.jpg.asset.json';
import billabong from '@/assets/billabong.jpg.asset.json';
import { z } from 'zod';

export const sections = ['2000s Hiphop', 'Older Brother Core', 'Modern Streetwear', 'Surfwear'] as const;
export type Section = typeof sections[number];
export interface Piece { id: string; brand: string; section: Section; era: string; signature: string; fit: string; image: string | null; colors: string[]; custom?: boolean }
export const pieces: Piece[] = [
 { id:'ecko', brand:'Ecko Unltd', section:sections[0], era:'Late 90s / Early 2000s', signature:'Oversized Graphic Tees, Skate Sneakers & Red Rhino Branding', fit:'Baggy / Relaxed', image:ecko.url, colors:['ink','red','denim'] },
 { id:'southpole', brand:'Southpole', section:sections[0], era:'2000s Street / Hip-Hop', signature:'Oversized Contrast-Trim Button-Ups, Pocket Detailing & Baggy Denim', fit:'Ultra-Baggy', image:southpole.url, colors:['alabaster','red','denim'] },
 { id:'jnco', brand:'JNCO', section:sections[0], era:'Late 90s / 2000s Skate & Rave', signature:'Extreme Wide-Leg Denim, Corduroy Cords & Crown Logo Tees', fit:'Extra-Wide Leg', image:jnco.url, colors:['denim','stone','red'] },
 { id:'affliction', brand:'Affliction', section:sections[1], era:'Mid-to-Late 2000s', signature:'Distressed Grunge Graphics, Heavy Gothic Typography & Washed Denim', fit:'Fitted / Raw-Edge', image:affliction.url, colors:['ink','stone','alabaster'] },
 { id:'tapout', brand:'Tapout', section:sections[1], era:'2000s MMA / Grunge Era', signature:'All-Over Tribal & Skull Prints, Metallic Foil Graphics & Heavy Zip Hoodies', fit:'Boxy / Athletic', image:tapout.url, colors:['ink','red','stone'] },
 { id:'bape', brand:'Bape', section:sections[2], era:'Ura-Harajuku / Modern Streetwear', signature:'Full-Zip Shark Hoodies, Color Camo & Varsity Jackets', fit:'Boxy Street', image:bape.url, colors:['olive','pink','denim'] },
 { id:'chrome-hearts', brand:'Chrome Hearts', section:sections[2], era:'Luxury Gothic Streetwear', signature:'Cemetery Cross Patches, Old English Logos & Patchwork Trucker Hats', fit:'Heavyweight / Relaxed', image:chrome.url, colors:['ink','alabaster','red'] },
 { id:'stussy', brand:'Stussy', section:sections[2], era:'80s Surf-to-Modern Streetwear', signature:'World Tour Chapter Tees, Hand-Drawn Script & Heavy Fleece', fit:'Relaxed / Boxy', image:stussy.url, colors:['ink','alabaster','pink'] },
 { id:'billabong', brand:'Billabong', section:sections[3], era:'2000s–Modern Surf Archive', signature:'Camo & Panel Boardshorts, Wave Logo Prints & Quick-Dry Surfwear', fit:'Knee-Length Boardshort', image:billabong.url, colors:['olive','ink','stone'] },
];
export const spotlights: Record<Section, { overview: string; brands: string }> = {
 '2000s Hiphop': {overview:'Born from the intersection of hip-hop, skate culture, and the streets. Oversized silhouettes, bold graphics, and denim that made its own rules.', brands:'Ecko Unltd · Southpole · JNCO'},
 'Older Brother Core': {overview:'The raw energy of the mid-2000s, worn loud and unapologetic. Distressed graphics, gothic lettering, and fight-night staples define the era.', brands:'Affliction · Tapout'},
 'Modern Streetwear': {overview:'From Tokyo’s backstreets to a worldwide cultural language. Signature graphics, considered silhouettes, and unmistakable details connect the chapters.', brands:'Bape · Chrome Hearts · Stussy'},
 'Surfwear': {overview:'A wardrobe shaped by the coast and a life in motion. Technical boardshorts, wave graphics, and easy silhouettes carry the spirit beyond the water.', brands:'Billabong'},
};
export function filterPieces(items: Piece[], section: string, search: string) {
 const q=search.trim().toLowerCase();
 return items.filter(p => (section==='All Archives' || p.section===section) && [p.brand,p.section,p.era,p.signature,p.fit].join(' ').toLowerCase().includes(q));
}
export function lookbookSummary(items: Piece[]) {
 return 'ARCHIVE // 01 — Saved Lookbook\n\n'+items.map((p,i)=>`${String(i+1).padStart(2,'0')}. ${p.brand}\nSection: ${p.section}\nEra: ${p.era}\nSignature: ${p.signature}\nFit: ${p.fit}`).join('\n\n');
}
export const submissionSchema = z.object({
 brand:z.string().trim().min(1).max(80), section:z.enum(sections), era:z.string().trim().min(1).max(120),
 signature:z.string().trim().min(1).max(600), fit:z.string().trim().min(1).max(100),
 image:z.string().max(2000).refine(v => !v || /^https:\/\//.test(v), 'Use a secure https image URL'),
});
