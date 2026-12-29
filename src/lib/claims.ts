import { type Claim, PROFILE } from '../profile.ts';
import { DIFFICULTIES } from './taxonomy.ts';
import { getWriteups, type Writeup } from './writeups.ts';

const hardness = (w: Writeup) => DIFFICULTIES.indexOf(w.data.difficulty as never);

/** Each claim with the writeups that back it up, hardest first. Claims without proof are dropped. */
export async function provenClaims(): Promise<(Claim & { proof: Writeup[] })[]> {
  const writeups = await getWriteups();
  return PROFILE.claims
    .map((claim) => ({
      ...claim,
      proof: writeups
        .filter((w) => w.data.tags.some((tag) => claim.tags.includes(tag)))
        .sort((a, b) => hardness(b) - hardness(a)),
    }))
    .filter((claim) => claim.proof.length > 0);
}
