(() => {
  const giftButton = document.querySelector('#gift-button');
  const giftSection = document.querySelector('#gift-section');
  const letterSection = document.querySelector('#letter-section');
  const letterStage = document.querySelector('#letter-stage');
  const memoriesSection = document.querySelector('#memories');
  const slides = [...document.querySelectorAll('.letter-slide')];
  const prevButton = document.querySelector('#prev-button');
  const nextButton = document.querySelector('#next-button');
  const continueButton = document.querySelector('#continue-button');
  const controls = document.querySelector('.letter-controls');
  const progressIndicator = document.querySelector('#progress-indicator');
  const replayButton = document.querySelector('#replay-button');
  const photoButton = document.querySelector('#photo-button');
  const lightbox = document.querySelector('#lightbox');
  const lightboxClose = document.querySelector('#lightbox-close');
  const musicPrompt = document.querySelector('#music-prompt');
  const music = document.querySelector('#background-music');
  const musicYesButton = document.querySelector('#music-yes');
  const musicNoButton = document.querySelector('#music-no');
  const musicStatus = document.querySelector('#music-prompt-status');
  const heroTitle = document.querySelector('#hero-title');
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (musicPrompt && music && musicYesButton && musicNoButton && musicStatus) {
    let isStartingMusic = false;
    document.body.classList.add('is-locked');
    musicYesButton.focus();

    const closeMusicPrompt = (stopMusic) => {
      if (stopMusic) music.pause();
      musicPrompt.hidden = true;
      document.body.classList.remove('is-locked');
      if (heroTitle) heroTitle.focus({ preventScroll: true });
    };

    const showMusicError = () => {
      if (musicPrompt.hidden) return;
      isStartingMusic = false;
      musicYesButton.focus();
      musicStatus.textContent = 'Lagunya tidak bisa diputar di browser ini. Coba gunakan format MP3 atau WAV.';
    };

    musicYesButton.addEventListener('click', () => {
      if (isStartingMusic) return;
      isStartingMusic = true;
      try {
        const playback = music.play();
        if (!playback || typeof playback.then !== 'function') {
          closeMusicPrompt();
          return;
        }
        playback.then(() => {
          if (musicPrompt.hidden) {
            music.pause();
            return;
          }
          closeMusicPrompt();
        }).catch(showMusicError);
      } catch {
        showMusicError();
      }
    });
    musicNoButton.addEventListener('click', () => closeMusicPrompt(true));
    document.addEventListener('keydown', (event) => {
      if (musicPrompt.hidden) return;
      if (event.key === 'Escape') {
        closeMusicPrompt(true);
        return;
      }
      if (event.key === 'Tab') {
        const lastButton = event.shiftKey ? musicYesButton : musicNoButton;
        const firstButton = event.shiftKey ? musicNoButton : musicYesButton;
        if (document.activeElement === lastButton) {
          event.preventDefault();
          firstButton.focus();
        }
      }
    });
  }

  if (!giftButton || !letterSection || slides.length === 0) return;

  let activeIndex = 0;
  let isAnimating = false;
  let giftOpened = false;
  let touchStartX = null;
  let lastFocusedElement = null;

  const formatSlideNumber = (index) => String(index + 1).padStart(2, '0');

  const setSlideHeight = () => {
    const activeSlide = slides[activeIndex];
    if (!activeSlide) return;
    const viewport = document.querySelector('.slides-viewport');
    const card = document.querySelector('.letter-card');
    if (!viewport || !card) return;
    if (document.body.classList.contains('is-letter-mode')) {
      viewport.style.minHeight = '0';
      card.style.minHeight = '0';
      return;
    }
    if (window.innerWidth > 680) {
      viewport.style.minHeight = '';
      card.style.minHeight = '';
      return;
    }
    const slideHeight = activeSlide.scrollHeight;
    viewport.style.minHeight = `${Math.max(590, slideHeight + 105)}px`;
    card.style.minHeight = `${Math.max(720, slideHeight + 138)}px`;
  };

  const updateButtons = () => {
    prevButton.disabled = activeIndex === 0 || isAnimating;
    nextButton.disabled = activeIndex === slides.length - 1 || isAnimating;
    continueButton.disabled = isAnimating;
    controls.classList.toggle('is-final', activeIndex === slides.length - 1);
    progressIndicator.textContent = `${formatSlideNumber(activeIndex)} / ${formatSlideNumber(slides.length - 1)}`;
    progressIndicator.setAttribute('aria-label', `Currently on letter page ${activeIndex + 1} of ${slides.length}`);
  };

  const showSlide = (nextIndex) => {
    if (isAnimating || nextIndex < 0 || nextIndex >= slides.length || nextIndex === activeIndex) return;
    isAnimating = true;
    const oldIndex = activeIndex;
    const direction = nextIndex > oldIndex ? 'forward' : 'backward';
    const oldSlide = slides[oldIndex];
    const nextSlide = slides[nextIndex];
    activeIndex = nextIndex;

    oldSlide.classList.remove('is-active');
    oldSlide.classList.add('is-leaving');
    nextSlide.classList.add('is-from-left');
    nextSlide.classList.add('is-active');
    nextSlide.setAttribute('aria-hidden', 'false');
    oldSlide.setAttribute('aria-hidden', 'true');
    if (direction === 'forward') nextSlide.classList.remove('is-from-left');
    updateButtons();
    setSlideHeight();

    window.setTimeout(() => {
      oldSlide.classList.remove('is-leaving');
      nextSlide.classList.remove('is-from-left');
      isAnimating = false;
      updateButtons();
      const heading = nextSlide.querySelector('h3');
      if (heading) heading.focus({ preventScroll: true });
    }, prefersReducedMotion ? 0 : 570);
  };

  const unlockLetter = () => {
    if (giftOpened) return;
    giftOpened = true;
    giftButton.classList.add('is-opening');
    document.body.classList.add('is-locked');
    window.setTimeout(() => {
      document.body.classList.remove('is-locked');
      letterSection.classList.add('is-unlocked');
      document.body.classList.add('is-letter-mode');
      letterSection.removeAttribute('aria-describedby');
      giftButton.setAttribute('aria-expanded', 'true');
      setSlideHeight();
      window.setTimeout(() => {
        letterStage.focus({ preventScroll: true });
      }, prefersReducedMotion ? 0 : 650);
    }, prefersReducedMotion ? 0 : 800);
  };

  const resetSlides = () => {
    slides.forEach((slide, index) => {
      slide.classList.toggle('is-active', index === 0);
      slide.classList.remove('is-leaving', 'is-from-left');
      slide.setAttribute('aria-hidden', index === 0 ? 'false' : 'true');
    });
    activeIndex = 0;
    isAnimating = false;
    updateButtons();
    setSlideHeight();
  };

  giftButton.addEventListener('click', unlockLetter);
  prevButton.addEventListener('click', () => showSlide(activeIndex - 1));
  nextButton.addEventListener('click', () => showSlide(activeIndex + 1));
  continueButton.addEventListener('click', () => {
    document.body.classList.remove('is-letter-mode');
    letterSection.classList.remove('is-unlocked');
    memoriesSection.classList.add('is-visible');
    document.body.classList.add('is-memories-mode');
    replayButton.focus({ preventScroll: true });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !lightbox.hidden) {
      closeLightbox();
      return;
    }
    if (!giftOpened || !document.body.classList.contains('is-letter-mode') || !letterSection.matches(':focus-within, :hover')) return;
    if (event.target.matches('input, textarea, [contenteditable="true"]')) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      showSlide(activeIndex + 1);
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showSlide(activeIndex - 1);
    }
  });

  letterStage.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });

  letterStage.addEventListener('touchend', (event) => {
    if (touchStartX === null) return;
    const distance = event.changedTouches[0].screenX - touchStartX;
    if (Math.abs(distance) > 45) showSlide(activeIndex + (distance < 0 ? 1 : -1));
    touchStartX = null;
  }, { passive: true });

  replayButton.addEventListener('click', () => {
    resetSlides();
    document.body.classList.remove('is-letter-mode');
    document.body.classList.remove('is-memories-mode');
    letterSection.classList.remove('is-unlocked');
    memoriesSection.classList.remove('is-visible');
    giftOpened = false;
    giftButton.classList.remove('is-opening');
    giftButton.setAttribute('aria-expanded', 'false');
    giftButton.focus({ preventScroll: true });
    if ('scrollBehavior' in document.documentElement.style) {
      giftSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    } else {
      giftSection.scrollIntoView();
    }
  });

  const openLightbox = () => {
    lastFocusedElement = document.activeElement;
    lightbox.hidden = false;
    document.body.classList.add('is-locked');
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.classList.remove('is-locked');
    if (lastFocusedElement) lastFocusedElement.focus();
  };

  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      lightboxClose.focus();
    }
  });

  photoButton.addEventListener('click', openLightbox);
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  window.addEventListener('resize', setSlideHeight);
  updateButtons();
  setSlideHeight();
})();
