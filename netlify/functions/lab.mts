import type { Config } from '@netlify/functions';
import lab from '../../server/online-lab.mts';
import { onlineCommunity } from './_shared/community.mjs';
export default (req: Request) => lab(req, onlineCommunity);
export const config: Config = { path: '/api/*' };
