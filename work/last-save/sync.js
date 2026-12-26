'use strict';
// h264-mp4-encoder 1.0.12 emits this single-track MP4 without stss. A player
// may then try to seek into a P frame. Validate this exact mux layout before
// adding only the IDR sample table. This is deliberately not a general muxer.
function withSyncSamples(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u32 = at => view.getUint32(at);
  const check = ok => { if (!ok) throw new Error('Unexpected MP4 layout'); };
  function children(start, end) {
    const boxes = new Map();
    for (let at = start; at < end;) {
      check(end - at >= 8);
      const size = u32(at);
      check(size >= 8 && at + size <= end);
      const name = String.fromCharCode(...bytes.subarray(at+4,at+8));
      if (name !== 'free') check(!boxes.has(name));
      boxes.set(name, {at, end: at+size, size});
      at += size;
    }
    return boxes;
  }

  let boxes = children(0,bytes.length);
  const media = boxes.get('mdat');
  const parents = [];
  for (const name of ['moov','trak','mdia','minf','stbl']) {
    const parent = boxes.get(name);
    check(parent && media && parent.at >= media.end);
    parents.push(parent);
    boxes = children(parent.at+8,parent.end);
    if (name === 'mdia') {
      const track = boxes.get('mdhd');
      check(track && u32(track.at+8) === 0 && u32(track.at+20) === 90000 &&
            u32(track.at+24) === 270000);
    }
  }
  const timing = boxes.get('stts'), sizes = boxes.get('stsz');
  const chunks = boxes.get('stco'), grouping = boxes.get('stsc');
  check(timing?.size === 24 && u32(timing.at+12) === 1 &&
        u32(timing.at+16) === 90 && u32(timing.at+20) === 3000);
  check(sizes?.size === 380 && u32(sizes.at+12) === 0 && u32(sizes.at+16) === 90);
  check(grouping?.size === 28 && u32(grouping.at+12) === 1 &&
        u32(grouping.at+16) === 1 && u32(grouping.at+20) === 30 && u32(grouping.at+24) === 1);
  check(chunks?.size === 28 && u32(chunks.at+12) === 3);

  const ids = [];
  let pos = media.at+8;
  for (let i=0; i<90; i++) {
    if (i%30 === 0) check(u32(chunks.at+16+(i/30)*4) === pos);
    const length = u32(sizes.at+20+i*4);
    check(length >= 5 && pos+length <= media.end && u32(pos) === length-4);
    const nal = bytes[pos+4] & 31;
    check(nal === (i%30 === 0 ? 5 : 1));
    if (nal === 5) ids.push(i+1);
    pos += length;
  }
  check(pos === media.end && ids.join(',') === '1,31,61');

  const size = 16+ids.length*4;
  const existing = boxes.get('stss');
  if (existing) {
    check(existing.size === size && u32(existing.at+8) === 0 && u32(existing.at+12) === ids.length);
    ids.forEach((id,i) => check(u32(existing.at+16+i*4) === id));
    return bytes;
  }
  // All chunks precede the insertion, so stco offsets stay exactly as written.
  const at = timing.end;
  const result = new Uint8Array(bytes.length+size);
  result.set(bytes.subarray(0,at));
  result.set(bytes.subarray(at),at+size);
  const out = new DataView(result.buffer);
  out.setUint32(at,size);
  out.setUint32(at+4,0x73747373); // stss, version and flags are zero
  out.setUint32(at+12,ids.length);
  ids.forEach((id,i) => out.setUint32(at+16+i*4,id));
  for (const parent of parents) out.setUint32(parent.at,parent.size+size);
  return result;
}
