import shadowBytes from '../../../vendor/survivor-shadows.bin';
import {illumination} from './shadow-cache.mjs';

export const applyVisibility=illumination(shadowBytes);
