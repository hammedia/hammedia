# vendor — 같이 실어 둔 남의 것

`face.html`(관상)과 `palm.html`(손금)이 **같은 폴더에서만** 읽는 파일이다. 두 페이지는 CDN이나 다른 호스트를 부르지 않는다(페이지의 CSP가 `connect-src 'self'`로 막고 있다). 공개할 때 이 폴더를 두 HTML과 같은 자리에 그대로 올린다.

받은 날: 2026-12-30

| 파일 | 크기(바이트) | 어디서 | 버전 | SHA-256 |
|---|---:|---|---|---|
| `mediapipe/vision_bundle.js` | 137,735 | npm `@mediapipe/tasks-vision` 꾸러미의 `vision_bundle.mjs` (내용 그대로, 파일 이름만 `.js`로) — https://registry.npmjs.org/@mediapipe/tasks-vision/-/tasks-vision-0.10.21.tgz | 0.10.21 | `40f4123dfcd75cfa58add046919cc6f52fde66f009ff582997c09ba54c6ba27c` |
| `mediapipe/wasm/vision_wasm_internal.js` | 204,284 | 같은 꾸러미 `wasm/` | 0.10.21 | `4a97e2520ba506c680ecd6ba6acfb146888afa0e2746d57f205352bc6ebb82eb` |
| `mediapipe/wasm/vision_wasm_internal.wasm` | 9,574,032 | 같은 꾸러미 `wasm/` | 0.10.21 | `f00ec4731faa23b3e714d00e88d4d10e2df5c0a427d3a2b4ae6e3526fdd14ef7` |
| `mediapipe/models/face_landmarker.task` | 3,758,596 | https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task | float16 / 1 | `64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff` |
| `mediapipe/models/hand_landmarker.task` | 7,819,105 | https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task | float16 / 1 | `fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1` |
| `mediapipe/LICENSE` | 12,331 | npm `@mediapipe/tasks-vision@1.5.0` 꾸러미의 LICENSE (0.10.21 꾸러미에는 LICENSE 파일이 들어 있지 않아 같은 프로젝트의 것을 넣음) | Apache-2.0 본문 | — |

합계 약 21.5MB (21,506,083바이트). 관상만 쓰면 13.7MB, 손금만 쓰면 17.7MB를 받는다.

## 라이선스
- MediaPipe Tasks Vision (자바스크립트·wasm): Apache License 2.0, © Google LLC / The MediaPipe Authors. 꾸러미 `package.json`의 `license` 값이 `Apache-2.0`이다.
- 모델 두 개(Face Landmarker, Hand Landmarker): 구글이 MediaPipe 공식 문서에서 내려받게 해 둔 모델 파일이다. **모델 자체의 라이선스 문구는 이번에 확인하지 못했다** — 공식 문서 페이지(아래)에는 「문서는 CC BY 4.0, 코드 예시는 Apache 2.0」만 적혀 있고, 모델별 조건은 각 모델 카드(PDF)에 있다. 돈을 받는 서비스로 바꾸기 전에 모델 카드를 열어 확인할 것.
  - https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker
  - https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker

## 왜 최신판(1.5.0)이 아니라 0.10.21인가
2026-12-30에 npm 최신판 1.5.0의 `vision_bundle.mjs`를 열어 보니 사용 기록을 `https://odml.pa.googleapis.com/v1/log`로 보내는 코드가 들어 있었다. 「사진과 결과는 기기 밖으로 나가지 않는다」는 약속과 어긋날 수 있어, 그 코드가 없는 0.10.21(바깥 주소 문자열 0개)을 골랐다. 판을 올릴 때는 묶음 안에 바깥 주소가 있는지 먼저 찾아볼 것:

```
grep -o 'https\?://[a-zA-Z0-9./_{}-]*' vision_bundle.mjs | sort -u
```

## 줄인 것
- wasm은 SIMD판 하나만 넣었다(0.10.21에는 SIMD 없는 판 9.4MB가 따로 있다). SIMD가 없는 오래된 브라우저(예: iOS 16.3 이하)에서는 페이지가 「이 브라우저가 오래돼서 못 잼」이라고 알린다.
- 소스맵(`.map`), 타입 정의, CommonJS 묶음은 넣지 않았다. `vision_bundle.js` 끝의 `sourceMappingURL` 주석은 그대로라 개발자 도구를 열면 없는 `.map`을 한 번 찾을 수 있다(같은 출처, 손님 화면과 무관).

## 다시 받기
```
npm pack @mediapipe/tasks-vision@0.10.21 && tar xzf mediapipe-tasks-vision-0.10.21.tgz
cp package/vision_bundle.mjs vendor/mediapipe/vision_bundle.js
cp package/wasm/vision_wasm_internal.{js,wasm} vendor/mediapipe/wasm/
curl -o vendor/mediapipe/models/face_landmarker.task https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task
curl -o vendor/mediapipe/models/hand_landmarker.task https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task
```
