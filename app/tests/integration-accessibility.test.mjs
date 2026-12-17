import test from 'node:test';
import assert from 'node:assert/strict';
import {contrast,accessibleColor} from '../public/integration-accessibility.mjs';
test('integration corrections meet WCAG small-text contrast on light and dark surfaces',()=>{for(const [fg,bg] of [[[107,114,128],[17,24,39]],[[148,163,184],[255,255,255]],[[245,158,11],[255,255,255]],[[107,115,148],[35,48,47]]]){const corrected=accessibleColor(fg,bg);assert.ok(contrast(corrected,bg)>=4.5);assert.ok(corrected.every(v=>Number.isInteger(v)&&v>=0&&v<=255));}assert.deepEqual(accessibleColor([0,0,0],[255,255,255]),[0,0,0]);});
