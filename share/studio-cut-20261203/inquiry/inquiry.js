(function () {
  "use strict";

  const WORKS = {
    "mapobada-interview": {
      title: "마포바다 · 굴찜 현장 인터뷰",
      description: "김재민 대표가 손님을 위해 굴 내는 방식을 바꾼 이야기를 가게에서 촬영했습니다.",
      scope: "가게 현장 촬영과 인터뷰 편집. 촬영 장소와 담고 싶은 이야기에 맞춰 견적을 안내합니다.",
      placeholder: "예: 우리 가게에서도 손님들께 들려주고 싶은 이야기가 있어요."
    },
    "mapobada-photo": {
      title: "마포바다 · 겨울 메뉴 사진 릴스",
      description: "가게에서 보내온 음식 사진으로 만든 짧은 메뉴 영상입니다.",
      scope: "보내 주신 사진과 문구로 세로 영상을 편집합니다.",
      placeholder: "예: 가게에서 찍은 사진으로 이번 겨울 메뉴를 소개하고 싶어요."
    },
    mapobada: {
      title: "제철담은 마포바다",
      description: "가게 홈페이지에 메뉴·전화·길찾기를 모으고, 매장 영상과 온라인 운영물을 연결한 고객 작업입니다.",
      scope: "가게 소개 페이지 · 메뉴와 찾아오는 길 · 매장 영상 · 월간 콘텐츠 운영",
      placeholder: "예: 우리 가게도 메뉴와 찾아오는 길을 한눈에 보여주는 페이지가 필요해요."
    },
    sizl: {
      title: "시즐(SIZL) · AI 광고 콘셉트",
      description: "햄미디어가 자체 기획한 제품 설명 영상 콘셉트입니다. 실제 제품의 권리는 시즐에 있습니다.",
      scope: "제품 설명 영상의 기획과 제작. 실제 자료·AI 활용·공개 범위는 상담에서 확인합니다.",
      placeholder: "예: 우리 제품의 특징을 처음 보는 사람도 이해할 수 있는 영상이 필요해요."
    },
    seoul: {
      title: "서울의 밤 · 〈한 장 다음의 서울〉",
      description: "제12회 서울 29초영화제에 출품한, 동네와 가게 이야기를 담은 AI 단편입니다.",
      scope: "동네·가게 이야기를 담는 짧은 소개 영상. 촬영 자료·AI 활용·공개 범위는 상담에서 함께 정합니다.",
      placeholder: "예: 우리 동네 가게의 이야기를 짧은 영상으로 담고 싶어요."
    },
    music: {
      title: "이경주 · 〈인생에 재미가 붙었다〉",
      description: "곡과 가사에 맞춰 실제 촬영, 장면, 타이포를 엮은 공식 뮤직비디오입니다.",
      scope: "곡·이야기와 가진 영상으로 공식 MV·편집 영상·숏폼을 기획하고 만듭니다. 음악과 출연자, 자료 사용 범위는 상담에서 확인합니다.",
      placeholder: "예: 이미 촬영한 영상과 곡을 살려 뮤직비디오나 짧은 편집본을 만들고 싶어요."
    },
    studio: {
      title: "HAM MEDIA 작업실",
      description: "작품에서 마음에 든 부분이나 필요한 결과를 떠오르는 대로 적어 주세요.",
      scope: "영상 · 소개 페이지 · 운영 자료 · AI 활용 · 교육",
      placeholder: "예: 지금 해결하고 싶은 일과 필요한 변화를 편하게 적어 주세요."
    }
  };

  const params = new URLSearchParams(window.location.search);
  const requestedWork = params.get("work");
  const workKey = Object.prototype.hasOwnProperty.call(WORKS, requestedWork) ? requestedWork : "studio";
  const work = WORKS[workKey];
  const requestedSource = params.get("source");
  const sourceLabel = requestedSource === "internal-test-studio-cut-20261203" ? requestedSource : "studio-inquiry";
  const requestSource = sourceLabel + "|work=" + workKey;
  const returnTargets = {
    "mapobada-interview": "case-mapobada", "mapobada-photo": "case-mapobada-photo",
    mapobada: "case-mapobada-web", sizl: "case-sizl", seoul: "screen", music: "case-music", studio: "studio"
  };
  const fromYard = workKey === "seoul" && params.get("via") === "dellacasa";
  const yard = new URL("/ham-media-archive/dellacasa/", location.origin);
  if (params.get("from") === "screening") yard.searchParams.set("from", "screening");
  if (["en", "ja"].includes(params.get("lang"))) yard.searchParams.set("lang", params.get("lang"));
  yard.hash = "shelf-seoul";
  const returnHref = fromYard ? yard.href : "../#" + returnTargets[workKey];
  if (fromYard) document.querySelector(".selected-work .eyebrow").textContent = "델라카사 창가에서 본 작품";

  const form = document.getElementById("quote-request-form");
  const taskField = document.getElementById("daily-task");
  const contactField = document.getElementById("contact");
  const honeypot = document.getElementById("website");
  const submitButton = document.getElementById("submit-button");
  const submitLabel = document.getElementById("submit-label");
  const cancelButton = document.getElementById("cancel-button");
  const status = document.getElementById("submit-status");
  const errorSummary = document.getElementById("error-summary");
  const errorSummaryCopy = document.getElementById("error-summary-copy");
  const fields = [
    { element: taskField, error: document.getElementById("daily-task-error"), label: "맡기고 싶은 일" },
    { element: contactField, error: document.getElementById("contact-error"), label: "회신 연락처" }
  ];
  const rateLimitKey = "ham_quote_last_submit_at";
  const rateLimitMs = 10 * 60 * 1000;
  let isSubmitting = false;
  let uncertainPreviousSend = false;

  document.title = work.title + " 문의 | HAM MEDIA";
  document.getElementById("work-title").textContent = work.title;
  document.getElementById("work-description").textContent = work.description;
  document.getElementById("work-scope").textContent = work.scope;
  taskField.placeholder = work.placeholder;
  document.querySelectorAll("[data-return-to-work]").forEach(function (link) {
    link.href = returnHref;
  });

  const classicQuoteLink = document.getElementById("classic-quote-link");
  const classicQuoteUrl = new URL("/quote/", window.location.origin);
  classicQuoteUrl.searchParams.set("source", requestSource);
  classicQuoteLink.href = classicQuoteUrl.pathname + classicQuoteUrl.search;
  form.dataset.requestSource = requestSource;

  function setStatus(state, message) {
    status.textContent = message;
    if (state) status.dataset.state = state;
    else status.removeAttribute("data-state");
  }

  function clearFieldError(field) {
    field.element.removeAttribute("aria-invalid");
    field.error.textContent = "";
  }

  function isReplyableContact(value) {
    const contact = value.trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact)) return true;
    if (!/^[+()\d\s-]+$/.test(contact) || /-{2,}|\(\s*\)/.test(contact)) return false;
    if (!/^(?:\+|\d|\()/.test(contact) || !/\d$/.test(contact)) return false;
    if (contact.includes("+") && (contact[0] !== "+" || contact.indexOf("+", 1) !== -1)) return false;

    const opens = (contact.match(/\(/g) || []).length;
    const closes = (contact.match(/\)/g) || []).length;
    if (opens !== closes || opens > 1) return false;
    if (opens === 1) {
      const openAt = contact.indexOf("(");
      const closeAt = contact.indexOf(")");
      if (openAt > closeAt || !/\d/.test(contact.slice(openAt + 1, closeAt))) return false;
    }

    const compact = contact.replace(/[()\s-]/g, "");
    if (!/^\+?\d+$/.test(compact)) return false;
    const digits = compact.replace(/\D/g, "");
    if (compact[0] === "+") return /^[1-9]\d{7,14}$/.test(digits);
    return /^0\d{8,11}$/.test(digits) || /^1[5-8]\d{6}$/.test(digits) || /^[1-9]\d{9,14}$/.test(digits);
  }

  function validateFields() {
    const invalid = [];
    fields.forEach(function (field) {
      const value = field.element.value.trim();
      const tooLong = field.element.maxLength > 0 && field.element.value.length > field.element.maxLength;
      const invalidContact = field.element === contactField && value && !isReplyableContact(value);
      if (!value || tooLong || invalidContact) {
        field.element.setAttribute("aria-invalid", "true");
        field.error.textContent = tooLong
          ? field.element.maxLength + "자 이내로 정리해 주세요."
          : invalidContact
            ? "이메일(예: hello@example.com)이나 회신받을 전화번호를 끝까지 적어 주세요. 국제번호도 가능합니다."
            : "이 내용을 적어 주세요.";
        invalid.push(field);
      } else {
        clearFieldError(field);
      }
    });
    errorSummary.hidden = invalid.length === 0;
    if (invalid.length) {
      errorSummaryCopy.textContent = invalid.map(function (field) {
        return field.label + "을(를) 확인해 주세요.";
      }).join(" ");
      errorSummary.focus();
      setStatus("error", "표시된 항목을 확인하면 보낼 수 있습니다.");
      return false;
    }
    errorSummaryCopy.textContent = "";
    return true;
  }

  function hasDraft() {
    return Boolean(taskField.value.trim() || contactField.value.trim());
  }

  function confirmLeave() {
    if (!hasDraft()) return true;
    const leave = window.confirm("작성한 내용은 아직 전송되지 않았어요. 작품으로 돌아가면 이 화면의 입력이 사라집니다. 돌아갈까요?");
    if (!leave) setStatus(null, "계속 작성할 수 있어요. 입력은 전송되지 않았습니다.");
    return leave;
  }

  document.querySelectorAll("[data-confirm-leave]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (!confirmLeave()) event.preventDefault();
    });
  });

  cancelButton.addEventListener("click", function () {
    if (confirmLeave()) window.location.assign(returnHref);
  });

  fields.forEach(function (field) {
    field.element.addEventListener("input", function () {
      if (field.element.value.trim() && field.element.value.length <= field.element.maxLength) {
        clearFieldError(field);
        if (fields.every(function (item) { return !item.element.hasAttribute("aria-invalid"); })) {
          errorSummary.hidden = true;
          errorSummaryCopy.textContent = "";
        }
      }
      if (uncertainPreviousSend) {
        setStatus("uncertain", "앞선 요청은 접수됐을 수도 있습니다. 다시 보내면 문의가 중복될 수 있습니다.");
      }
    });
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (isSubmitting) return;
    setStatus(null, "");
    if (!validateFields()) return;

    if (uncertainPreviousSend) {
      const retry = window.confirm("앞선 요청의 접수 여부를 확인하지 못했습니다. 중복 접수가 생길 수 있어요. 그래도 다시 보내시겠어요?");
      if (!retry) return;
      uncertainPreviousSend = false;
    }

    if (honeypot.value) {
      setStatus("error", "요청을 확인할 수 없습니다.");
      submitButton.disabled = true;
      return;
    }

    // 두 칸 문의에서 묻지 않은 상세 항목은 운영 접수표에 미기재로 보낸다.
    const notProvided = "선택 항목 미기재";
    const payload = {
      daily_task: taskField.value.trim(),
      desired_result: notProvided,
      team_size_devices: notProvided,
      data_security: null,
      timeline_maintenance: notProvided,
      contact: contactField.value.trim(),
      source: requestSource
    };

    let lastAt = 0;
    try { lastAt = Number(window.localStorage.getItem(rateLimitKey) || 0); } catch (error) {}
    if (Date.now() - lastAt < rateLimitMs) {
      setStatus("error", "이 브라우저에서 최근 문의를 보냈습니다. 중복 전송을 막기 위해 10분 뒤 다시 시도해 주세요.");
      return;
    }

    isSubmitting = true;
    submitButton.disabled = true;
    submitButton.dataset.state = "loading";
    submitLabel.textContent = "보내는 중…";
    setStatus(null, "보내는 중입니다. 잠시만 기다려 주세요.");

    try {
      const response = await fetch("https://jhdcznxbebekgninpdnt.supabase.co/rest/v1/quote_requests", {
        method: "POST",
        headers: {
          "apikey": "sb_publishable_5bNIQB2iil31WejPIJhftQ_i0FgMr7k",
          "Content-Type": "application/json",
          "Prefer": "return=minimal"
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000)
      });
      if (!response.ok) {
        const requestError = new Error("Request failed: " + response.status);
        requestError.uncertain = response.status >= 500 || response.status === 408;
        throw requestError;
      }

      try { window.localStorage.setItem(rateLimitKey, String(Date.now())); } catch (error) {}
      setStatus("success", "문의가 접수됐습니다. 기획 담당 세아가 내용을 확인하고 남겨 주신 연락처로 서면 답변을 드립니다.");
      form.dispatchEvent(new Event("quote-submitted", { bubbles: true }));
      form.reset();
      fields.forEach(function (field) { clearFieldError(field); });
      errorSummary.hidden = true;
      errorSummaryCopy.textContent = "";
      submitButton.disabled = true;
      submitLabel.textContent = "접수 완료";
    } catch (error) {
      console.error("quote_requests insert error:", error);
      const outcomeUnknown = error.uncertain || error instanceof TypeError || error.name === "TimeoutError" || error.name === "AbortError";
      if (outcomeUnknown) {
        uncertainPreviousSend = true;
        submitLabel.textContent = "접수 여부 확인 후 다시 보내기";
        setStatus("uncertain", "응답을 확인하지 못해 접수 여부를 알 수 없습니다. 입력은 그대로 남아 있습니다. 중복 접수를 막으려면 이메일로 먼저 확인해 주세요.");
      } else {
        submitLabel.textContent = "다시 시도";
        setStatus("error", "접수되지 않았습니다. 작성한 내용은 그대로 남아 있습니다. 다시 시도할 수 있습니다.");
      }
    } finally {
      isSubmitting = false;
      submitButton.removeAttribute("data-state");
      if (status.dataset.state !== "success") submitButton.disabled = false;
    }
  });

  submitButton.disabled = false;
})();
