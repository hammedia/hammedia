(()=>{
  for(const [id,name] of [['playPals','MalangFriends'],['familyLink','MalangFamily']]){
    const el=document.getElementById(id);
    if(el)el.onclick=()=>{
      if(window[name]?.open)window[name].open();
      else alert('메뉴를 다 불러오지 못했어. 인터넷을 확인하고 한 번 더 열어 줘.');
    };
  }
})();
