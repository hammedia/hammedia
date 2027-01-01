(() => {
  'use strict';
  const key='ham_service_inquiry_v1';
  const names={video:'영상 제작',page:'소개 페이지',document:'문서·책 편집',monthly:'월간 운영',automation:'반복 업무 정리'};
  const params=new URLSearchParams(location.search);
  const source=params.get('source')||'';
  const reservationMessage=source==='work-menu-guide-reservation-message';
  const reservationGuide=reservationMessage||source==='work-menu-guide-one-more';
  if(reservationGuide){
    document.getElementById('form-title').textContent='우리 가게 예약 안내 제작 문의';
    document.getElementById('inquiry-example').textContent='인원이나 시간에 따라 예약 방법이 달라진다면, 지금 쓰는 기준을 한 줄 적어 주세요.';
    document.getElementById('q1').placeholder='예: 4명까지는 온라인 신청, 5명부터는 전화 문의로 안내하고 싶어요.';
    const examplesLink=document.getElementById('inquiry-examples-link');
    examplesLink.href=reservationMessage?'/work/menu-guide/reservation-message/':'/work/menu-guide/#one-more-guest';
    examplesLink.textContent=reservationMessage?'예약 안내문 만들기로 돌아가기 →':'예약 안내 체험 다시 보기 →';
  }
  const malangPurchase=source==='malang-workshop-3900';
  const malangTitle='말랑공방 정식판 3,900원 구매 문의';
  if(malangPurchase){
    document.documentElement.classList.add('malang-purchase');
    document.title=malangTitle+' | HAM MEDIA';
    document.getElementById('form-title').textContent=malangTitle;
    document.getElementById('inquiry-example').textContent='아래 문의 내용을 확인하고 답변 받을 연락처만 적어 주세요. 문의 내용은 필요에 맞게 고칠 수 있어요.';
    document.getElementById('q1').placeholder='말랑공방 정식판 3,900원 구매를 문의합니다.';
    document.getElementById('qc-note').textContent='구매 문의 답변 용도로만 사용, 홍보에는 쓰지 않습니다.';
    document.getElementById('quote-submit-btn').firstChild.textContent='구매 문의 보내기 ';
    const examplesLink=document.getElementById('inquiry-examples-link');
    examplesLink.href='/malang/workshop/';
    examplesLink.textContent='말랑공방 무료 체험 다시 보기 →';
  }
  const shopWebsiteSources=['home-featured','naver-restaurant-homepage-guide'];
  if(shopWebsiteSources.includes(source)){
    document.getElementById('form-title').textContent='가게 홈페이지 문의';
    document.getElementById('inquiry-example').textContent='손님이 홈페이지에서 먼저 확인했으면 하는 것을 한 가지 적어 주세요. 지금 쓰는 메뉴판이나 예약 주소가 있다면 함께 적어 주세요.';
    document.getElementById('q1').placeholder='예: 모임 손님이 인원과 예산을 고르면 한 상 가격을 볼 수 있게 하고 싶습니다';
    document.getElementById('q2').placeholder='예: 메뉴와 가격을 보고 네이버 예약으로 갈 수 있는 모바일 홈페이지';
    const examplesLink=document.getElementById('inquiry-examples-link');
    examplesLink.href='/services/#web-mapobada';
    examplesLink.textContent='마포바다 홈페이지 사례 다시 보기 →';
  }
  const monthlyOperations=source==='service-menu-monthly';
  if(source==='video-mapo-home-month'||source==='video-shop-news-month'){
    const storageKey='ham_notice_month_v1';
    const field=document.getElementById('q1');
    const status=document.getElementById('inquiry-handoff-status');
    const examples=document.getElementById('inquiry-examples-link');
    document.getElementById('form-title').textContent='우리 가게 홍보·관리 문의';
    document.getElementById('inquiry-example').textContent='첫 달 55만 원, 그다음 석 달 165만 원(부가세 포함)입니다. 자주 바뀌는 소식이나 대신 관리할 곳을 알려 주세요.';
    examples.href='/tools/desk/soldout/'+(source==='video-mapo-home-month'?'?from=mapo-home':'')+'#news';
    examples.textContent='가게 소식 예시 다시 보기 →';
    field.placeholder='예) 주말마다 달라지는 메뉴와 품절 소식을 인스타와 홈페이지에 올리고 싶어요.';
    let draft=null;
    try{
      const raw=sessionStorage.getItem(storageKey);
      sessionStorage.removeItem(storageKey);
      draft=JSON.parse(raw);
    }catch{}
    const now=Date.now();
    if(!field.value.trim()&&draft?.source===source&&Number.isFinite(draft.until)&&draft.until>now&&draft.until<=now+300000&&
       typeof draft.text==='string'&&draft.text.trim()&&draft.text.length<=field.maxLength){
      field.value=draft.text;
      field.dispatchEvent(new Event('input',{bubbles:true}));
      status.textContent='선택하신 소식을 가져왔어요. 수정할 수 있고 아직 전송되지 않았어요.';
      status.hidden=false;
      document.getElementById('quote-request-form').addEventListener('quote-submitted',()=>{status.hidden=true;});
    }
    return;
  }
  const mapobadaAd=source==='ig-ad-mapobada-1215'||source==='ig-ad-mapobada-1226';
  if(mapobadaAd){
    document.getElementById('mapo-case-try').href='/?source='+source+'#play-title';
  }
  if(monthlyOperations||mapobadaAd){
    document.getElementById('form-title').textContent=mapobadaAd?'가게 홍보·관리 문의':'가게 월간 운영 문의';
    document.getElementById('inquiry-example').textContent='메뉴·가격·영업시간·가게 소식 중 자주 바뀌는 것 한 가지를 알려 주세요. 지금 쓰는 채널을 아시면 함께 적어 주세요.';
    document.getElementById('q1').placeholder='예: 메뉴와 가격이 바뀔 때 네이버와 매장 메뉴판에 같이 반영하고 싶습니다';
    const examplesLink=document.getElementById('inquiry-examples-link');
    examplesLink.href='/services/#case-mapobada-detail';
    examplesLink.textContent='마포바다 월간 운영 사례 다시 보기 →';
  }
  const academyLinks={
    'academy-room-change':'/work/room-change/',
    'academy-workshop':'/academy/',
    'academy-workshop-hero':'/academy/',
    'academy-workshop-youtube-10min':'/academy/#shop-sign-practice',
    'academy-shop-sign-practice':'/academy/#shop-sign-practice',
    'academy-classroom-workshop':'/academy/classroom/',
    'naver-ai-workshop':'/academy/#shop-sign-practice'
  };
  if(Object.hasOwn(academyLinks,source)){
    document.getElementById('form-title').textContent='팀·기관 AI 교육 문의';
    document.getElementById('inquiry-example').textContent='참여할 분이 수업에서 함께 해 보고 싶은 일을 한 가지 적어 주세요. 예상 인원과 희망일을 알고 계시면 아래에 함께 적어 주세요.';
    const examplesLink=document.getElementById('inquiry-examples-link');
    examplesLink.href=academyLinks[source];
    examplesLink.textContent='교육과 실습 다시 보기 →';
    document.getElementById('q1').placeholder='예: 매장 직원들과 손님이 자주 묻는 질문에 답하는 글을 만들어 보고 싶습니다';
    document.getElementById('q2').placeholder='예: 수업에서 만든 안내 문구 한 장을 매장에서 직접 써 보고 싶습니다';
    document.getElementById('q3').placeholder='예: 매장 직원 8명, 각자 노트북 사용';
    document.getElementById('q5').placeholder='예: 1월 둘째 주 평일 오후';
  }
  if(source==='academy-room-change'){
    const topics={room:'강의실 변경',booking:'예약 시간 변경',stock:'메뉴 품절'};
    const topic=params.get('topic');
    const task=Object.hasOwn(topics,topic)?topics[topic]:'강의실 변경';
    document.getElementById('form-title').textContent='기업·기관 AI 실습 교육비 문의';
    document.getElementById('inquiry-example').textContent='선택한 상황을 넣었습니다. 우리 팀 사정에 맞게 고치고 연락처를 남겨 주세요. 인원과 희망일은 선택 사항입니다.';
    const field=document.getElementById('q1');
    if(!field.value)field.value=task+' 상황을 두 역할로 나눠, AI가 고친 안내를 이용자가 따라가며 확인하는 팀 교육을 문의합니다. 가능한 진행 방식과 비용을 알려 주세요.';
    document.getElementById('q2').placeholder='예: 우리 팀이 반복해서 쓰는 확인 문장 한 장';
    document.getElementById('q3').placeholder='예: 교육 담당자 10명, 각자 휴대폰 사용';
  }
  if(source==='work-room-change'){
    document.getElementById('form-title').textContent='휴대폰 실습 화면 제작비 문의';
    document.getElementById('inquiry-example').textContent='수업에서 참가자가 직접 선택해 볼 상황을 적어 주세요. 개인정보와 기밀은 넣지 마세요.';
  }
  const editingCases={
    'video-services-editing':{
      title:'촬영해 둔 자료 편집 문의',
      example:'예: 휴대폰으로 촬영한 매장 영상과 사진을 30초 소개 영상으로 만들고 싶습니다',
      href:'/services/#case-existing-footage'
    },
    'video-expert-interview':{
      title:'촬영해 둔 인터뷰 편집 문의',
      example:'예: 40분 인터뷰에서 손님이 자주 묻는 질문을 골라 3분 영상으로 만들고 싶습니다',
      href:'/services/#case-expert-interview'
    },
    'video-material-reuse':{
      title:'여러 채널에 쓸 영상 편집 문의',
      example:'예: 같은 행사 영상에서 홈페이지용 영상과 인스타 릴스 한 편을 만들고 싶습니다',
      href:'/services/#content-flow'
    },
    'video-work-QDBrMzHcxM4':{
      title:'찍어 둔 영상으로 숏폼 편집 문의',
      example:'예: 매장 영상으로 숏폼을 만들고 싶어요. 처음 보는 분이 대표 메뉴를 바로 알아보면 좋겠습니다.',
      href:'/work/shorts-opening/'
    },
    'video-work-NjKU_TtXC8I':{
      title:'가지고 있는 영상 편집 문의',
      example:'예: 촬영해 둔 골프 연습 영상에서 공 맞는 소리를 살려 짧은 소개 영상으로 만들고 싶습니다',
      href:'/services/#case-lee-music-video'
    }
  };
  const editingCaseSource=source==='threads-music-video'?'video-work-NjKU_TtXC8I':source;
  if(Object.hasOwn(editingCases,editingCaseSource)){
    const editingCase=editingCases[editingCaseSource];
    document.getElementById('form-title').textContent=editingCase.title;
    document.getElementById('inquiry-example').textContent='이미 가진 영상·사진과 만들고 싶은 결과를 한 줄로 적어 주세요. 원본 분량과 희망 공개일은 아는 만큼 적어 주세요.';
    document.getElementById('q1').placeholder=editingCase.example;
    document.getElementById('q4').placeholder='예: 인터뷰 영상 40분, 외부 공개에서 빼야 할 장면 2곳';
    const examplesLink=document.getElementById('inquiry-examples-link');
    examplesLink.href=editingCase.href;
    examplesLink.textContent='보고 온 편집 사례 다시 보기 →';
    if(editingCaseSource==='video-work-QDBrMzHcxM4'){
      const openings={
        product:'찍어 둔 메뉴·제품 영상으로 숏폼 편집을 문의합니다. 손님이 음식이나 제품을 받는 장면부터 보여 주고 싶습니다.',
        process:'찍어 둔 작업 과정 영상으로 숏폼 편집을 문의합니다. 완성된 모습을 먼저 보여 주고 만드는 장면을 이어 보고 싶습니다.',
        answer:'찍어 둔 설명·인터뷰 영상으로 숏폼 편집을 문의합니다. 손님이 자주 묻는 질문과 답변 한 문장을 앞에 두고 싶습니다.'
      };
      const opening=params.get('opening');
      const task=document.getElementById('q1');
      if(Object.hasOwn(openings,opening)&&!task.value.trim()){
        task.value=openings[opening];
        document.getElementById('inquiry-example').textContent='고르신 첫 장면을 아래에 옮겼어요. 보유한 자료와 원하는 결과를 더 적고, 내용을 확인해 보내 주세요.';
      }
    }
  }
  const productVideoSources=['video-product-structure','naver-heypcb-product-explainer'];
  const productExperience=source==='video-propeller-experience';
  if(source==='video-audio-product-series'){
    document.getElementById('form-title').textContent='제품 숏폼 제작 문의';
    document.getElementById('inquiry-example').textContent='먼저 보여 줄 제품 하나와 손님이 자주 묻는 질문을 적어 주세요. 공개 가능한 제품 사진이나 소개 영상이 있다면 아래에 함께 적어 주세요.';
    const examplesLink=document.getElementById('inquiry-examples-link');
    examplesLink.href='/services/#case-audio-product-series';
    examplesLink.textContent='오디오 제품 숏폼 사례 다시 보기 →';
    document.getElementById('q1').placeholder='예: 스피커를 책상에 두면 어떤 크기인지 사진과 영상으로 설명하고 싶습니다';
    document.getElementById('q2').placeholder='예: 유튜브 쇼츠에 올릴 제품 소개 영상 1편';
  }
  if(productVideoSources.includes(source)||productExperience){
    document.getElementById('form-title').textContent=productExperience?'제품 설명 영상·체험 문의':'제품 설명 영상 문의';
    document.getElementById('inquiry-example').textContent='고객에게 보여 주고 싶은 제품의 동작이나 구조를 한 가지 적어 주세요. 공개할 수 있는 사진이나 제품 소개 페이지가 있다면 아래에 함께 적어 주세요.';
    const examplesLink=document.getElementById('inquiry-examples-link');
    examplesLink.href=productExperience?'/examples/constant-speed-propeller/':'/services/#product-explainer';
    examplesLink.textContent=productExperience?'프로펠러 체험 다시 보기 →':'모터 설명 영상 예시 다시 보기 →';
    document.getElementById('q1').placeholder=productExperience
      ?'예: 고객이 손잡이를 움직여 부품의 작동을 비교해 볼 수 있게 만들고 싶습니다'
      :'예: 손잡이를 돌리면 안쪽 부품이 어떻게 움직이는지 보여 주고 싶습니다';
    document.getElementById('q2').placeholder=productExperience
      ?'예: 설명회에서 참석자가 휴대폰으로 직접 써 볼 수 있는 체험'
      :'예: 제품 소개 페이지에서 볼 수 있는 40초 영상';
    document.getElementById('q3').placeholder='예: 제품을 처음 쓰는 고객, 주로 휴대폰에서 봅니다';
    document.getElementById('q4').placeholder='예: 공개 제품 소개 주소 / 외부에 공개할 수 없는 도면';
  }
  const cases={
    mapobada:{name:'마포바다 홈페이지',href:'/services/#web-mapobada',text:'마포바다 홈페이지 사례를 보고 문의합니다.\n우리 가게의 소개와 메뉴, 찾아오는 길을 한곳에서 볼 수 있는 웹사이트를 만들고 싶습니다.'},
    hammedia:{name:'HAM MEDIA 자사 홈페이지',href:'/services/#web-hammedia',text:'HAM MEDIA 자사 홈페이지 사례를 보고 문의합니다.\n글과 작업 사례를 살리면서 서비스와 문의로 이어지는 웹사이트를 만들고 싶습니다.'}
  };
  if(source==='video-first-open-2027'){
    document.getElementById('form-title').textContent='우리 가게 새해 인사 영상 견적 문의';
    document.getElementById('inquiry-example').textContent='연락처를 남겨 주세요. 가지고 계신 사진이나 영상, 원하는 날짜를 함께 적어도 좋아요.';
  }
  let stopClassText='현장 강의를 멈춰 보는 온라인 실습으로 만들고 싶습니다. 제작 범위와 견적을 문의합니다.';
  const kitTools={
    'class-kit-ice':{"name": "아이스브레이킹 질문 카드", "href": "/tools/class-kit/ice/", "text": "‘아이스브레이킹 질문 카드’ 도구를 써 보고 문의합니다. 우리 모임의 분위기에 맞춘 첫 질문과 대화 카드 제작을 맡기고 싶습니다. 가능한 범위와 견적을 알려 주세요."},
    'class-kit-bingo':{"name": "친구 찾기 빙고 만들기", "href": "/tools/class-kit/bingo/", "text": "‘친구 찾기 빙고 만들기’ 도구를 써 보고 문의합니다. 모임 주제에 맞춘 참가자 빙고와 첫 대화 활동지 제작을 맡기고 싶습니다. 가능한 범위와 견적을 알려 주세요."},
    'class-kit-order':{"name": "순서 맞추기 활동지 만들기", "href": "/tools/class-kit/order/", "text": "‘순서 맞추기 활동지 만들기’ 도구를 써 보고 문의합니다. 수강생이 스스로 순서를 정하고 확인하는 실습 제작을 맡기고 싶습니다. 가능한 범위와 견적을 알려 주세요."},
    'class-kit-choice':{"name": "양자택일 퀴즈 만들기", "href": "/tools/class-kit/choice/", "text": "‘양자택일 퀴즈 만들기’ 도구를 써 보고 문의합니다. 선택에 따라 결과가 달라지는 두 장면의 온라인 실습 제작을 맡기고 싶습니다. 가능한 범위와 견적을 알려 주세요."},
    'class-kit-taboo':{"name": "금지어 게임", "href": "/tools/class-kit/taboo/", "text": "‘금지어 게임’ 도구를 써 보고 문의합니다. 교육에 꼭 필요한 용어를 익히는 맞춤형 설명 게임 제작을 맡기고 싶습니다. 가능한 범위와 견적을 알려 주세요."},
    'class-kit-pairs':{"name": "짝 맞추기 게임", "href": "/tools/class-kit/pairs/", "text": "‘짝 맞추기 게임’ 도구를 써 보고 문의합니다. 수업 용어와 그림을 짝지어 익히는 복습용 게임 제작을 맡기고 싶습니다. 가능한 범위와 견적을 알려 주세요."},
    'class-kit-draw':{"name": "발표자 뽑기", "href": "/tools/class-kit/draw/", "text": "‘발표자 뽑기’ 도구를 써 보고 문의합니다. 수강생이 돌아가며 참여하는 발표 순서와 미션 카드 제작을 맡기고 싶습니다. 가능한 범위와 견적을 알려 주세요."},
    'class-kit-timer':{"name": "발표 타이머", "href": "/tools/class-kit/timer/", "text": "‘발표 타이머’ 도구를 써 보고 문의합니다. 발표 시간에 맞춘 실습 진행 화면과 발표 안내 자료 제작을 맡기고 싶습니다. 가능한 범위와 견적을 알려 주세요."},
    'class-kit-feedback':{"name": "발표 피드백 활동지", "href": "/tools/class-kit/feedback/", "text": "‘발표 피드백 활동지’ 도구를 써 보고 문의합니다. 발표 목적별 관찰 기준과 동료 평가 활동지 제작을 맡기고 싶습니다. 가능한 범위와 견적을 알려 주세요."},
    'class-kit-exit':{"name": "퇴실 티켓 만들기", "href": "/tools/class-kit/exit/", "text": "‘퇴실 티켓 만들기’ 도구를 써 보고 문의합니다. 수업을 마친 뒤 스스로 해 보는 과제와 마무리 질문지 제작을 맡기고 싶습니다. 가능한 범위와 견적을 알려 주세요."},
    'class-kit-home':{"name": "수업 준비실", "href": "/tools/class-kit/", "text": "‘수업 준비실’ 도구를 써 보고 문의합니다. 현장 수업을 직접 풀어 보는 모바일 실습으로 옮기는 콘텐츠 제작을 맡기고 싶습니다. 가능한 범위와 견적을 알려 주세요."}
  };
  const kitTool=Object.hasOwn(kitTools,source)?kitTools[source]:null;
  const stopClass=source==='work-stop-class'||!!kitTool;
  const reloadLesson=stopClass&&performance.getEntriesByType?.('navigation')?.[0]?.type==='reload';
  let lessonStorageError=false;
  if(stopClass){
    document.getElementById('form-title').textContent='온라인 실습 제작 문의';
    document.getElementById('inquiry-example').textContent='수업 주제와 수강생이 자주 하는 실수를 적어 주세요. 아래 문장을 고쳐서 보내실 수 있어요.';
    document.getElementById('q1').placeholder='예: 신입 직원이 가격표에서 잘못된 금액을 찾아 고치는 연습을 만들고 싶어요.';
    document.getElementById('q2').placeholder='예: 신입 교육 때 휴대폰에서 바로 해 보는 실습 두 장면';
    const examplesLink=document.getElementById('inquiry-examples-link');
    examplesLink.href=kitTool?.href||'/work/stop-class/';
    examplesLink.textContent=kitTool?kitTool.name+' 다시 보기 →':'소금빵 실습 다시 보기 →';
    if(kitTool){
      document.getElementById('form-title').textContent='맞춤 수업 자료 제작 문의';
      document.getElementById('inquiry-example').textContent='수업 주제와 참여 인원, 만들고 싶은 자료를 알려 주세요. 예시 문장을 원하는 대로 고쳐 보세요.';
    }else try {
      const note=sessionStorage.getItem('ham_stop_class_note');
      if(note && note.trim() && note.length<=500)stopClassText=note;
      sessionStorage.removeItem('ham_stop_class_note');
    }catch{}
  }
  const recipes={
    ...kitTools,
    'field-home':{name:'현장 계산기 모음',href:'/tools/field/',text:'우리 현장에 맞는 계산기를 만들고 싶어요. 계산 결과를 안내문으로도 쓸 수 있을까요? 제작 비용과 기간이 궁금합니다.'},
    'desk-home':{name:'가게·영상·강의 실무 도구 모음',href:'/tools/desk/',text:'자주 쓰는 자료를 자동으로 만드는 도구를 맡기고 싶어요. 제작 비용과 기간이 궁금합니다.'},
    'field-wait':{"name":"식당 웨이팅 시간 계산기","href":"/tools/field/wait/","text":"‘식당 웨이팅 시간 계산기’ 사용 후 문의합니다. 가게의 대기 안내 화면에 필요한 자료와 예상 비용, 일정을 알려 주세요."},
    'field-batch':{"name":"단체 도시락 준비량 계산기","href":"/tools/field/batch/","text":"‘단체 도시락 준비량 계산기’ 사용 후 문의합니다. 단체 도시락 주문 페이지에 필요한 자료와 예상 비용, 일정을 알려 주세요."},
    'field-last-order':{"name":"라스트 오더 계산기","href":"/tools/field/last-order/","text":"‘라스트 오더 계산기’ 사용 후 문의합니다. 영업시간 안내 페이지에 필요한 자료와 예상 비용, 일정을 알려 주세요."},
    'field-badges':{"name":"행사 명찰 인쇄 매수 계산기","href":"/tools/field/badges/","text":"‘행사 명찰 인쇄 매수 계산기’ 사용 후 문의합니다. 행사 참가 안내 화면에 필요한 자료와 예상 비용, 일정을 알려 주세요."},
    'field-talks':{"name":"발표 시간표 만들기","href":"/tools/field/talks/","text":"‘발표 시간표 만들기’ 사용 후 문의합니다. 강연 영상 편집에 필요한 자료와 예상 비용, 일정을 알려 주세요."},
    'field-photo':{"name":"단체사진 줄 배치도","href":"/tools/field/photo/","text":"‘단체사진 줄 배치도’ 사용 후 문의합니다. 행사 사진 촬영에 필요한 자료와 예상 비용, 일정을 알려 주세요."},
    'field-storage':{"name":"동영상 촬영 용량 계산기","href":"/tools/field/storage/","text":"‘동영상 촬영 용량 계산기’ 사용 후 문의합니다. 행사 영상 촬영에 필요한 자료와 예상 비용, 일정을 알려 주세요."},
    'field-slideshow':{"name":"사진 슬라이드쇼 시간 계산기","href":"/tools/field/slideshow/","text":"‘사진 슬라이드쇼 시간 계산기’ 사용 후 문의합니다. 기념 영상 제작에 필요한 자료와 예상 비용, 일정을 알려 주세요."},
    'field-slow':{"name":"슬로모션 재생 시간 계산기","href":"/tools/field/slow/","text":"‘슬로모션 재생 시간 계산기’ 사용 후 문의합니다. 슬로모션 영상 제작에 필요한 자료와 예상 비용, 일정을 알려 주세요."},
    'field-crop':{"name":"영상 화면비 자르기 계산기","href":"/tools/field/crop/","text":"‘영상 화면비 자르기 계산기’ 사용 후 문의합니다. 가로 영상의 세로 편집에 필요한 자료와 예상 비용, 일정을 알려 주세요."},
    'desk-menu':{"name": "단체 메뉴 예산 계산기", "href": "/tools/desk/menu/", "text": "단체 메뉴 예산 계산기 도구를 써 보고 문의합니다. 우리 가게 메뉴를 직접 조합하는 예약 페이지에 필요한 자료와 제작 기간, 비용을 알려 주세요."},
    'desk-pickup':{"name": "포장 주문 수령 시간표", "href": "/tools/desk/pickup/", "text": "포장 주문 수령 시간표 도구를 써 보고 문의합니다. 우리 매장 전용 포장 예약 안내 화면에 필요한 자료와 제작 기간, 비용을 알려 주세요."},
    'desk-soldout':{"name": "품절 안내문 만들기", "href": "/tools/desk/soldout/", "text": "품절 안내문 만들기 도구를 써 보고 문의합니다. 품절과 대체 메뉴를 함께 보여 주는 모바일 메뉴판에 필요한 자료와 제작 기간, 비용을 알려 주세요."},
    'desk-shoot':{"name": "제품 숏폼 촬영표", "href": "/tools/desk/shoot/", "text": "제품 숏폼 촬영표 도구를 써 보고 문의합니다. 제품 시연 숏폼 촬영과 편집에 필요한 자료와 제작 기간, 비용을 알려 주세요."},
    'desk-subtitle':{"name": "SRT 자막 파일 만들기", "href": "/tools/desk/subtitle/", "text": "SRT 자막 파일 만들기 도구를 써 보고 문의합니다. 영상에 맞춘 자막 타이밍 조정과 편집에 필요한 자료와 제작 기간, 비용을 알려 주세요."},
    'desk-interview':{"name": "가게 소개 인터뷰 질문지", "href": "/tools/desk/interview/", "text": "가게 소개 인터뷰 질문지 도구를 써 보고 문의합니다. 가게 대표 인터뷰 기획과 소개 영상 제작에 필요한 자료와 제작 기간, 비용을 알려 주세요."},
    'desk-slides':{"name": "강의 시작용 QR 슬라이드", "href": "/tools/desk/slides/", "text": "강의 시작용 QR 슬라이드 도구를 써 보고 문의합니다. 우리 수업 전용 QR 실습과 진행 자료에 필요한 자료와 제작 기간, 비용을 알려 주세요."},
    'desk-run':{"name": "강의 시간표 계산기", "href": "/tools/desk/run/", "text": "강의 시간표 계산기 도구를 써 보고 문의합니다. 강의 진행표와 참여형 수업 자료 제작에 필요한 자료와 제작 기간, 비용을 알려 주세요."},
    'desk-teams':{"name": "워크숍 조 편성표", "href": "/tools/desk/teams/", "text": "워크숍 조 편성표 도구를 써 보고 문의합니다. 행사에 맞춘 조 편성 화면과 참가자 안내 자료에 필요한 자료와 제작 기간, 비용을 알려 주세요."},
    'desk-intro':{"name": "자기소개 시간 계산기", "href": "/tools/desk/intro/", "text": "자기소개 시간 계산기 도구를 써 보고 문의합니다. 행사용 자기소개 대본과 소개 영상 제작에 필요한 자료와 제작 기간, 비용을 알려 주세요."},

    'work-stop-class':{name:'소금빵 가게 · 멈춰 보는 온라인 수업',href:'/work/stop-class/',text:stopClassText},
    'work-menu-guide-reservation-message':{name:'우리 가게 예약 안내문 만들기',href:'/work/menu-guide/reservation-message/',text:''},
    'work-menu-guide-one-more':{name:'한 명만 더 눌러 보세요',href:'/work/menu-guide/#one-more-guest',text:''},
    'work-room-change':{name:'몇 호에 도착했나요? · 갈림길 실습',href:'/work/room-change/',text:'강의실 변경 체험처럼, 실제 업무에서 자주 생기는 실수를 직접 선택하고 결과를 확인하는 모바일 실습을 만들고 싶습니다.'},
    'video-notes-bread':{"name":"빵 나오는 시간 · 가게 영상 제작","href":"/greetings/shop-notes/bread/","text":"빵 나오는 시간 카드를 보고 문의합니다. 빵을 꺼내는 장면과 굽는 시간 중심으로 짧은 영상을 만들고 싶습니다. 필요한 촬영 자료와 편당 견적을 알려 주세요."},
    'video-notes-last':{"name":"마지막 주문 · 가게 영상 제작","href":"/greetings/shop-notes/last/","text":"마지막 주문 카드를 보고 문의합니다. 대표 음식과 마지막 주문 시간 중심으로 짧은 영상을 만들고 싶습니다. 필요한 촬영 자료와 편당 견적을 알려 주세요."},
    'video-notes-sold':{"name":"품절 안내 · 가게 영상 제작","href":"/greetings/shop-notes/sold/","text":"품절 안내 카드를 보고 문의합니다. 디저트와 다시 판매하는 날짜 중심으로 짧은 영상을 만들고 싶습니다. 필요한 촬영 자료와 편당 견적을 알려 주세요."},
    'video-notes-pickup':{"name":"케이크 픽업 · 가게 영상 제작","href":"/greetings/shop-notes/pickup/","text":"케이크 픽업 카드를 보고 문의합니다. 케이크와 매장 픽업 동선 중심으로 짧은 영상을 만들고 싶습니다. 필요한 촬영 자료와 편당 견적을 알려 주세요."},
    'video-notes-seats':{"name":"단체 예약 · 가게 영상 제작","href":"/greetings/shop-notes/seats/","text":"단체 예약 카드를 보고 문의합니다. 단체석과 예약 방법 중심으로 짧은 영상을 만들고 싶습니다. 필요한 촬영 자료와 편당 견적을 알려 주세요."},
    'video-notes-salon':{"name":"미용실 빈자리 · 가게 영상 제작","href":"/greetings/shop-notes/salon/","text":"미용실 빈자리 카드를 보고 문의합니다. 시술 공간과 빈자리 예약 방법 중심으로 짧은 영상을 만들고 싶습니다. 필요한 촬영 자료와 편당 견적을 알려 주세요."},
    'video-notes-flower':{"name":"꽃다발 주문 마감 · 가게 영상 제작","href":"/greetings/shop-notes/flower/","text":"꽃다발 주문 마감 카드를 보고 문의합니다. 꽃다발 제작과 사전 주문 안내 중심으로 짧은 영상을 만들고 싶습니다. 필요한 촬영 자료와 편당 견적을 알려 주세요."},
    'video-notes-class':{"name":"원데이 클래스 · 가게 영상 제작","href":"/greetings/shop-notes/class/","text":"원데이 클래스 카드를 보고 문의합니다. 원데이 수업과 참가 신청 안내 중심으로 짧은 영상을 만들고 싶습니다. 필요한 촬영 자료와 편당 견적을 알려 주세요."},
    'video-notes-parking':{"name":"주차 안내 · 가게 영상 제작","href":"/greetings/shop-notes/parking/","text":"주차 안내 카드를 보고 문의합니다. 손님이 찾아오는 길과 주차장 입구 중심으로 짧은 영상을 만들고 싶습니다. 필요한 촬영 자료와 편당 견적을 알려 주세요."},
    'video-notes-break':{"name":"임시 휴무 · 가게 영상 제작","href":"/greetings/shop-notes/break/","text":"임시 휴무 카드를 보고 문의합니다. 재개장 소식과 새롭게 달라진 가게 중심으로 짧은 영상을 만들고 싶습니다. 필요한 촬영 자료와 편당 견적을 알려 주세요."},
    'video-notes-all':{"name":"우리 가게 공지 · 가게 영상 제작","href":"/greetings/shop-notes/","text":"우리 가게 공지 카드를 보고 문의합니다. 가게 소식 중심으로 짧은 영상을 만들고 싶습니다. 필요한 촬영 자료와 편당 견적을 알려 주세요."},
    'video-first-open-2027':{name:'새해 첫 영업일 · 가게 영상 제작',href:'/greetings/first-open/',text:'새해 첫 영업일 카드를 보고 문의합니다. 가게 사진이나 영상으로 새해 인사 숏폼을 만들고 싶어요. 편당 견적과 가능한 일정을 알려 주세요.'},
    'recipe-old-photo-restore':{name:'AI 실전 레시피 · 오래된 가족사진 복원',href:'/recipes/old-photo-restore/',text:'사진 복원 레시피를 보고 문의합니다.\n복원하고 싶은 사진: [장수, 흑백/컬러, 손상 정도]\n원하는 결과: [복원본 파일 / 앨범 / 가족 영상]'},
    'recipe-dog-emoticon':{name:'AI 실전 레시피 · 강아지 이모티콘',href:'/recipes/dog-emoticon/',text:'강아지 이모티콘 레시피를 보고 문의합니다.\n만들고 싶은 것: [표정 그림 / 반려동물 영상 / 가게 마스코트]'},
    'recipe-store-photo-reels':{name:'AI 실전 레시피 · 가게 사진으로 홍보',href:'/recipes/store-photo-reels/',text:'가게 홍보 레시피를 보고 문의합니다.\n업종과 알리고 싶은 소식: [예: 횟집, 겨울 메뉴]\n가지고 있는 사진·영상: [대략 몇 장]'},
    'book-make':{name:'강의자료로 책 만들기 · 100쪽까지 49만 원',href:'/book/make/',text:'책 만들기를 보고 문의합니다.\n가지고 있는 자료: [슬라이드/글/일기, 몇 쪽]\n필요한 날짜: [언제까지]'},
    'recipe-hub':{name:'AI 실전 레시피',href:'/recipes/',text:''}
  };
  if(source.startsWith('video-notes-') && Object.hasOwn(recipes,source)){
    document.getElementById('form-title').textContent=recipes[source].name+' 문의';
    document.getElementById('inquiry-example').textContent='문구를 가게에 맞게 바꾸고 연락처를 남겨 주세요. 아직 전송되지 않았어요.';
  }
  if(source==='field-home'||source==='desk-home'){
    const field=source==='field-home';
    document.getElementById('q1').placeholder=field?'계산할 숫자와 필요한 결과를 적어 주세요.':'어떤 자료를 자주 만드시나요?';
    document.getElementById('form-title').textContent=field?'맞춤 계산기 제작 견적 문의':'맞춤 업무 도구 제작 견적 문의';
    document.getElementById('inquiry-example').textContent=field
      ?'예를 들어, 대기 인원을 넣으면 예상 시간과 손님께 보낼 문장이 나오게 하고 싶어요.'
      :'단체 주문표, 촬영표, 강의 시간표처럼 자주 만드는 자료와 줄이고 싶은 일을 알려 주세요.';
  }
  const caseId=params.get('case');
  const experience=['day100-service','day100-ending'].includes(source);
  const recipe=Object.hasOwn(recipes,source)?recipes[source]:null;
  const caseStudy=experience?{
    name:'〈문을 열고, 백일〉 체험형 콘텐츠',
    href:source==='day100-ending'?'/examples/open-door-day-100/':'/services/interactive-content/',
    text:''
  }:recipe?recipe:params.get('service')==='page'&&Object.hasOwn(cases,caseId||'')?cases[caseId]:null;
  const selected=source.replace(/^service-menu-/,'');
  const service=source.startsWith('service-menu-')&&Object.hasOwn(names,selected);
  const star=window.HamStarContext?.get();
  if(!service&&!star&&!caseStudy&&!malangPurchase)return;
  const status=document.getElementById('inquiry-handoff-status');
  const form=document.getElementById('quote-request-form');
  let draft;
  try { draft=JSON.parse(sessionStorage.getItem(key)); } catch {}
  if(service&&(draft?.version!==1||draft.selected!==selected||!Array.isArray(draft.drafts))){
    if(!monthlyOperations){
      status.hidden=false;
      status.textContent=`${names[selected]} 문의입니다. 이어받은 본문이 없으니 아래에 적어주세요.`;
    }
    return;
  }
  status.hidden=false;
  draft=draft?.version===1?draft:{version:1,drafts:[]};
  const signature=(window.HamStarContext?.signature(star)||'')+(malangPurchase?'|purchase='+source:experience?'|experience=day100':recipe?'|recipe='+source:caseStudy?'|case='+caseId:'');
  // A new lesson starts empty apart from the handoff. Reload only this tab's current lesson.
  const pending=reloadLesson&&draft.pendingLesson?.context===signature?draft.pendingLesson:null;
  const resumeLesson=reloadLesson&&!pending&&draft.quoteContext===signature;
  if(stopClass){
    const prior=pending?.text??(resumeLesson?draft.quoteOriginal:null);
    if(typeof prior==='string'&&prior.length<=500)caseStudy.text=prior;
    if(!reloadLesson){
      draft.pendingLesson={context:signature,text:caseStudy.text};
      try{sessionStorage.setItem(key,JSON.stringify(draft))}catch{lessonStorageError=true}
    }
  }
  const original=malangPurchase?'말랑공방 정식판 3,900원 구매를 문의합니다.':caseStudy?caseStudy.text:service?draft.drafts.find(row=>Array.isArray(row)&&row[0]===selected)?.[1]:'';
  const caseBox=document.getElementById('inquiry-case');
  if(caseStudy&&caseBox&&!reservationGuide&&!stopClass){
    caseBox.hidden=false;
    document.getElementById('inquiry-case-name').textContent=caseStudy.name;
    document.getElementById('inquiry-case-link').href=caseStudy.href;
  }
  if(typeof original!=='string') return;
  const ids=['q1','q2','q3','q4','q5','qc'];
  const fields=ids.map(id=>document.getElementById(id));
  if(experience){
    fields[0].placeholder='예: 주방 상담 전, 고객이 아일랜드 크기에 따른 동선을 골라 볼 웹 체험을 만들고 싶습니다.';
  }
  document.getElementById('inquiry-original').hidden=!service;
  document.getElementById('inquiry-original').open=original.length>fields[0].maxLength;
  document.getElementById('inquiry-original-text').textContent=original;
  const restore=(draft.quoteContext||'')===signature&&(!stopClass||resumeLesson);
  fields.forEach(field=>{
    if(field.value)return;
    const restored=restore?draft.quote?.[field.id]:null;
    if(field.id==='q1')field.value=draft.quoteOriginal===original&&typeof restored==='string'?restored:original;
    else if(typeof restored==='string')field.value=restored;
  });
  function report(){
    if(malangPurchase||reservationGuide){status.textContent='아직 문의가 전송되지 않았습니다.';return;}
    if(experience){status.textContent='어떤 업종에서 고객이 망설이는 선택을 보여주고 싶은지 알려주세요.';return;}
    if(caseStudy){status.textContent='원하는 일에 맞게 고쳐주세요. 아직 전송되지 않았습니다.';return;}
    if(!service){status.textContent='출발 정보를 이어받았습니다. 아래 내용을 확인하고 적어주세요. 아직 전송되지 않았습니다.';return;}
    status.textContent=fields[0].value.length>fields[0].maxLength
      ? `${service?names[selected]:'문의'} 내용을 그대로 가져왔습니다. 첫 항목은 ${fields[0].maxLength}자 이내로 정리해주세요. 원문은 아래에 보존했습니다.`
      : `${service?names[selected]:'문의'} 내용을 가져왔습니다. 나머지 항목을 확인한 뒤 보내주세요. 아직 전송되지 않았습니다.`;
  }
  function save(){
    let latest;try{latest=JSON.parse(sessionStorage.getItem(key));}catch{}
    draft.starVisit=window.HamStarContext?.visit(latest?.starVisit);draft.starContext=window.HamStarContext?.context(latest?.starContext);
    if(stopClass)delete draft.pendingLesson;
    draft.quoteContext=signature;
    draft.quoteOriginal=original;
    draft.quote=Object.fromEntries(fields.map(field=>[field.id,field.value]));
    try { sessionStorage.setItem(key,JSON.stringify(draft)); }
    catch { status.textContent='현재 입력은 남아 있지만 새로고침하면 복원되지 않을 수 있습니다. 페이지를 닫기 전에 내용을 복사해주세요.';return; }
    report();
  }
  fields.forEach(field=>field.addEventListener('input',save));
  form.addEventListener('quote-submitted',()=>{
    try { sessionStorage.removeItem(key); } catch {}
    document.getElementById('inquiry-original-text').textContent='';
    document.getElementById('inquiry-original').hidden=true;
    if(caseBox)caseBox.hidden=true;
    status.textContent='문의가 접수되어 이 탭에 보관한 초안을 지웠습니다.';
  });
  report();
  if(lessonStorageError)status.textContent='이 탭에 초안을 저장할 수 없어요. 새로고침하기 전에 문장을 복사해 주세요. 아직 전송되지 않았습니다.';
})();
