'use strict';
// The Windows employee audio routes do not exist on a static PWA host.
// The original ThaiVoicePack and installed browser voices remain available.
const PortableVoice=(()=>({ready:Promise.resolve(),available:()=>false,count:()=>0,get:async()=>{throw Error('Windows audio pack is not installed in this PWA')},onChange:()=>{}}))();
