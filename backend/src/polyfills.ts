import { Buffer } from 'buffer';

console.log('Polyfills loading...');

const bufferModule = require('buffer');

// Polyfill SlowBuffer for Node 25+ compatibility
if (!bufferModule.SlowBuffer) {
  bufferModule.SlowBuffer = Buffer;
  console.log('Patched buffer.SlowBuffer');
} else {
    console.log('buffer.SlowBuffer already exists');
}

if (typeof (global as any).SlowBuffer === 'undefined') {
  (global as any).SlowBuffer = Buffer;
  console.log('Polyfilled global.SlowBuffer');
}
