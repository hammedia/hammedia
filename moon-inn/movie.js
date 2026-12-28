/* 달빛객잔 · 수배장 펼치기와 직접 녹음한 목소리를 기기 안에서 영상으로 만든다. */
(function (root) {
  'use strict';
  // WebKit can write a negative final sample duration as an unsigned value.
  // Repair that one field in fragmented MP4 so players can reach the end.
  async function repairMp4(blob) {
    const bytes = await blob.arrayBuffer();
    const v = new DataView(bytes);
    const u32 = p => v.getUint32(p);
    const tag = p => String.fromCharCode(...new Uint8Array(bytes, p + 4, 4));
    function boxes(start, end) {
      const result = [];
      for (let p = start; p + 8 <= end;) {
        let n = u32(p);
        if (n === 0) n = end - p;
        if (n < 8 || p + n > end) break;
        result.push({p, end: p + n, type: tag(p)});
        p += n;
      }
      return result;
    }
    const children = b => boxes(b.p + 8, b.end);
    const top = boxes(0, bytes.byteLength);
    const moov = top.find(b => b.type === 'moov');
    if (!moov) return blob;
    const tracks = new Map();
    for (const trak of children(moov).filter(b => b.type === 'trak')) {
      const parts = children(trak);
      const tkhd = parts.find(b => b.type === 'tkhd');
      const mdia = parts.find(b => b.type === 'mdia');
      if (!tkhd || !mdia) continue;
      const media = children(mdia);
      const mdhd = media.find(b => b.type === 'mdhd');
      const hdlr = media.find(b => b.type === 'hdlr');
      if (!mdhd || !hdlr) continue;
      const id = u32(tkhd.p + (v.getUint8(tkhd.p + 8) === 1 ? 28 : 20));
      const scale = u32(mdhd.p + (v.getUint8(mdhd.p + 8) === 1 ? 28 : 20));
      const kind = String.fromCharCode(...new Uint8Array(bytes, hdlr.p + 16, 4));
      if (scale) tracks.set(id, {scale, kind});
    }
    let changed = false;
    for (const moof of top.filter(b => b.type === 'moof')) {
      for (const traf of children(moof).filter(b => b.type === 'traf')) {
        const parts = children(traf);
        const tfhd = parts.find(b => b.type === 'tfhd');
        if (!tfhd) continue;
        const track = tracks.get(u32(tfhd.p + 12));
        if (!track) continue;
        for (const trun of parts.filter(b => b.type === 'trun')) {
          const flags = u32(trun.p + 8) & 0xffffff;
          const count = u32(trun.p + 12);
          let p = trun.p + 16 + ((flags & 1) ? 4 : 0) + ((flags & 4) ? 4 : 0);
          for (let i = 0; i < count; i++) {
            for (const bit of [0x100, 0x200, 0x400, 0x800]) {
              if (!(flags & bit)) continue;
              if (p + 4 > trun.end) return blob;
              if (bit === 0x100 && u32(p) > track.scale * 30) {
                v.setUint32(p, Math.max(1, Math.round(track.scale * (track.kind === 'vide' ? 1 / 24 : 1024 / 48000))));
                changed = true;
              }
              p += 4;
            }
          }
        }
      }
    }
    return changed ? new Blob([bytes], {type: 'video/mp4'}) : blob;
  }
  root.makeMovie = async function makeMovie(canvas, audioBlob) {
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC || !root.MediaRecorder || !canvas || !audioBlob || !audioBlob.size)
      throw new Error('녹음과 영상 녹화를 지원하는 브라우저가 필요해요.');
    const ctx = new AC();
    let stream, recorder, source, stage, raf, stopTimer, watchdog;
    let disposed = false;
    function dispose() {
      if (disposed) return;
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      clearTimeout(stopTimer);
      clearTimeout(watchdog);
      if (source) { try { source.stop(); } catch (_) {} }
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (stage) stage.remove();
      if (ctx.state !== 'closed') ctx.close().catch(() => {});
    }
    try {
      // resume은 사용자 버튼을 누른 직후, 첫 await 전에 호출한다.
      const resume = ctx.resume();
      await resume;
      const bytes = await audioBlob.arrayBuffer();
      const audio = await ctx.decodeAudioData(bytes);
      if (!audio.duration || !Number.isFinite(audio.duration)) throw new Error('녹음을 읽지 못했어요.');
      const duration = Math.min(15, audio.duration);
      const snapshot = document.createElement('canvas');
      snapshot.width = canvas.width;
      snapshot.height = canvas.height;
      snapshot.getContext('2d').drawImage(canvas, 0, 0);
      stage = document.createElement('canvas');
      stage.width = canvas.width;
      stage.height = canvas.height;
      stage.setAttribute('aria-hidden', 'true');
      stage.style.cssText = 'position:fixed;left:-10000px;top:0;pointer-events:none';
      document.body.appendChild(stage);
      const pen = stage.getContext('2d');
      const w = stage.width, h = stage.height;
      const opening = 0.9;
      function draw(progress) {
        const p = Math.max(0, Math.min(1, progress / opening));
        pen.fillStyle = '#101b29';
        pen.fillRect(0, 0, w, h);
        if (p >= 1) {
          pen.drawImage(snapshot, 0, 0);
          return;
        }
        const eased = 1 - Math.pow(1 - p, 3);
        const edge = Math.max(0, h * eased);
        pen.save();
        pen.beginPath();
        pen.rect(0, 0, w, edge);
        pen.clip();
        pen.drawImage(snapshot, 0, 0);
        pen.restore();
        const band = Math.min(h * 0.045, h - edge);
        if (band > 0) {
          const shade = pen.createLinearGradient(0, edge, 0, edge + band);
          shade.addColorStop(0, '#c5a471');
          shade.addColorStop(0.4, '#f1d9a4');
          shade.addColorStop(1, '#5c432d');
          pen.fillStyle = shade;
          pen.fillRect(0, edge, w, band);
        }
      }
      draw(0);
      if (!stage.captureStream) throw new Error('이 브라우저는 그림 영상 녹화를 지원하지 않아요.');
      const videoStream = stage.captureStream(24);
      const destination = ctx.createMediaStreamDestination();
      source = ctx.createBufferSource();
      source.buffer = audio;
      source.connect(destination);
      stream = new MediaStream([...videoStream.getVideoTracks(), ...destination.stream.getAudioTracks()]);
      const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4',
        'video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/webm'];
      const mime = types.find(t => MediaRecorder.isTypeSupported(t));
      if (!mime) throw new Error('이 브라우저에서 만들 수 있는 영상 형식이 없어요.');
      recorder = new MediaRecorder(stream, {mimeType: mime, videoBitsPerSecond: 3500000, audioBitsPerSecond: 96000});
      return await new Promise((resolve, reject) => {
        const chunks = [];
        let failed = false;
        function fail(error) {
          if (failed) return;
          failed = true;
          try { if (recorder.state !== 'inactive') recorder.stop(); } catch (_) {}
          dispose();
          reject(error instanceof Error ? error : new Error('영상 녹화가 중단됐어요.'));
        }
        recorder.ondataavailable = event => { if (event.data && event.data.size) chunks.push(event.data); };
        recorder.onerror = event => fail(event.error || new Error('영상 녹화가 중단됐어요.'));
        recorder.onstop = async () => {
          if (failed) return;
          const actual = recorder.mimeType || chunks[0]?.type || mime;
          const ext = actual.includes('mp4') ? 'mp4' : 'webm';
          let blob = new Blob(chunks, {type: actual.split(';')[0]});
          dispose();
          if (!blob.size) return reject(new Error('영상 파일이 비어 있어요.'));
          if (ext === 'mp4') {
            try { blob = await repairMp4(blob); }
            catch (error) { reject(error); return; }
          }
          resolve(new File([blob], '달빛객잔_수배장.' + ext, {type: blob.type}));
        };
        recorder.onstart = () => {
          const started = performance.now();
          try { source.start(ctx.currentTime + opening, 0, duration); }
          catch (error) { fail(error); return; }
          function frame() {
            const elapsed = (performance.now() - started) / 1000;
            draw(elapsed);
            if (recorder.state === 'recording') raf = requestAnimationFrame(frame);
          }
          raf = requestAnimationFrame(frame);
          stopTimer = setTimeout(() => {
            draw(opening);
            if (recorder.state === 'recording') recorder.stop();
          }, (opening + duration + 0.35) * 1000);
        };
        watchdog = setTimeout(() => fail(new Error('영상 녹화가 너무 오래 걸려요. 화면을 켜고 다시 시도해 주세요.')), (opening + duration + 15) * 1000);
        try { recorder.start(); } catch (error) { fail(error); }
      });
    } catch (error) {
      dispose();
      throw error;
    }
  };
})(window);
