import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOMBRE, MASCOTA, RUTA_TALLER } from '../src/data/negocio.ts';

test('NOMBRE es Donpliego', () => assert.equal(NOMBRE, 'Donpliego'));
test('MASCOTA es Don Pliego', () => assert.equal(MASCOTA, 'Don Pliego'));
test('RUTA_TALLER es /taller/', () => assert.equal(RUTA_TALLER, '/taller/'));
