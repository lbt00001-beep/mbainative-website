import test from 'node:test';
import assert from 'node:assert/strict';
import {pickVoice} from '../public/assistant/core.mjs';
import {translate} from '../public/assistant/i18n.mjs';
test('English narration never selects a Spanish-only voice',()=>{const voices=[{lang:'es-ES',name:'Google español'},{lang:'en-GB',name:'English'}];assert.equal(pickVoice(voices,'Chrome','en').lang,'en-GB');assert.equal(pickVoice(voices.slice(0,1),'Chrome','en'),null);assert.equal(translate('Apartado 2 de 9','en'),'Section 2 of 9');assert.equal(translate('▶ Reproducir','en'),'▶ Play');assert.equal(translate('▶ Reproducir','es'),'▶ Reproducir');});
