import type { Beat } from '../../../engine/types';
import { PROLOG_BEATS } from './prolog';
import { M1_BEATS } from './m1';
import { M2_BEATS } from './m2';
import { M3_BEATS } from './m3';
import { M4_BEATS } from './m4';
import { M5_BEATS } from './m5';
import { M6_BEATS } from './m6';
import { M7_BEATS } from './m7';
import { M8_BEATS } from './m8';
import { M9_BEATS } from './m9';

/**
 * Story als Folge von Beats (siehe design.md, D4 Storyboard), je Mission eine Datei. Die Reihenfolge ist fest: Neue
 * Missionen kommen hinten dazu, denn ein Beat vor dem Stand eines laufenden Spiels würde dort nie angeboten.
 * Texte stehen in `texts/` und werden über ihren Schlüssel angesprochen.
 */
export const BEATS: Beat[] = [...PROLOG_BEATS, ...M1_BEATS, ...M2_BEATS, ...M3_BEATS, ...M4_BEATS, ...M5_BEATS, ...M6_BEATS, ...M7_BEATS, ...M8_BEATS, ...M9_BEATS];
