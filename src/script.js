// by @xsyanic (GitHub)
(function() {
  const ASSETS = {
    summonSfx: 'https://cdn.jsdelivr.net/gh/xsyanic/oiia-cat-js/assets/meow.mp3',
    deathSfx: 'https://cdn.jsdelivr.net/gh/xsyanic/oiia-cat-js/assets/death.mp3',
    catImgSrc: 'https://cdn.jsdelivr.net/gh/xsyanic/oiia-cat-js/assets/cat.png',
    catVideoSrc: 'https://cdn.jsdelivr.net/gh/xsyanic/oiia-cat-js/assets/cat.webm',
    backgroundMusic: 'https://cdn.jsdelivr.net/gh/xsyanic/oiia-cat-js/assets/oiiai.mp3',
    iconSrc: 'https://cdn.jsdelivr.net/gh/xsyanic/oiia-cat-js/assets/question_block.webp',
    iconSpawnedSrc: 'https://cdn.jsdelivr.net/gh/xsyanic/oiia-cat-js/assets/question_block.webp'
  };

  if (window.oiiaCatElement) {
    window.oiiaCatElement.img.remove();
    window.oiiaCatElement.video.remove();
    window.oiiaCatElement.audio.remove();
    window.oiiaCatElement.summonSfx.remove();
    window.oiiaCatElement.deathSfx.remove();
    window.oiiaCatElement.icon.remove();
    window.removeEventListener('resize', window.oiiaCatElement.resizeHandler);
    cancelAnimationFrame(window.oiiaCatElement.animationFrameId);
    delete window.oiiaCatElement;
    return;
  }

  window.oiiaCatElement = {};

  const summonSfx = document.createElement('audio');
  summonSfx.src = ASSETS.summonSfx;
  summonSfx.volume = 1.0;
  document.body.appendChild(summonSfx);

  const deathSfx = document.createElement('audio');
  deathSfx.src = ASSETS.deathSfx;
  deathSfx.volume = 1.0;
  document.body.appendChild(deathSfx);

  let velocityX = 14;
  let velocityY = 15;
  let running = false;
  let spawned = false; 
  let animationFrameId = null;
  let despawning = false;

  const catImg = document.createElement('img');
  catImg.src = ASSETS.catImgSrc;
  catImg.style.position = 'fixed';
  catImg.style.zIndex = '999999';
  catImg.style.width = '100px';
  catImg.style.height = '100px';
  catImg.style.cursor = 'pointer';
  catImg.style.pointerEvents = 'auto';
  catImg.style.display = 'none'; 
  document.body.appendChild(catImg);

  const catVideo = document.createElement('video');
  catVideo.src = ASSETS.catVideoSrc;
  catVideo.autoplay = true;
  catVideo.loop = true;
  catVideo.muted = true;
  catVideo.style.position = 'fixed';
  catVideo.style.zIndex = '999999';
  catVideo.style.width = '100px';
  catVideo.style.height = '100px';
  catVideo.style.display = 'none'; 
  catVideo.style.pointerEvents = 'auto';
  catVideo.style.cursor = 'pointer';
  document.body.appendChild(catVideo);

  const audio = document.createElement('audio');
  audio.src = ASSETS.backgroundMusic;
  audio.loop = true;
  audio.volume = 0.3;
  document.body.appendChild(audio);

  let posX = (window.innerWidth - 100) / 2;
  let posY = (window.innerHeight - 100) / 2;

  catImg.style.left = posX + 'px';
  catImg.style.top = posY + 'px';
  catVideo.style.left = posX + 'px';
  catVideo.style.top = posY + 'px';

  function clampPosition() {
    const screenW = window.innerWidth;
    const screenH = window.innerHeight;
    const catW = catVideo.offsetWidth;
    const catH = catVideo.offsetHeight;
    if (posX + catW > screenW) posX = screenW - catW;
    if (posY + catH > screenH) posY = screenH - catH;
    if (posX < 0) posX = 0;
    if (posY < 0) posY = 0;
    catVideo.style.left = posX + 'px';
    catVideo.style.top = posY + 'px';
    catImg.style.left = posX + 'px';
    catImg.style.top = posY + 'px';
  }

  window.oiiaCatElement.resizeHandler = clampPosition;
  window.addEventListener('resize', clampPosition);

  function getRandomVelocity() {
    const speed = Math.random() * 7 + 5;
    const angle = Math.random() * Math.PI * 2;
    return {
      x: Math.cos(angle) * speed,
      y: Math.sin(angle) * speed
    };
  }

  function animate() {
    if (!running) return;
    const screenW = window.innerWidth;
    const screenH = window.innerHeight;
    const catW = catVideo.offsetWidth;
    const catH = catVideo.offsetHeight;

    posX += velocityX;
    posY += velocityY;

    if (posX + catW >= screenW || posX <= 0) {
      const randomVel = getRandomVelocity();
      velocityX = posX <= 0 ? Math.abs(randomVel.x) : -Math.abs(randomVel.x);
      velocityY = randomVel.y;
    }

    if (posY + catH >= screenH || posY <= 0) {
      const randomVel = getRandomVelocity();
      velocityY = posY <= 0 ? Math.abs(randomVel.y) : -Math.abs(randomVel.y);
      velocityX = randomVel.x;
    }

    catVideo.style.left = posX + 'px';
    catVideo.style.top = posY + 'px';

    animationFrameId = requestAnimationFrame(animate);
    window.oiiaCatElement.animationFrameId = animationFrameId;
  }

  function toggleRunning() {
    if (!spawned || despawning) return;

    if (running) {
      running = false;
      cancelAnimationFrame(animationFrameId);
      catVideo.style.display = 'none';
      catImg.style.left = posX + 'px';
      catImg.style.top = posY + 'px';
      catImg.style.display = 'block';
      audio.pause();
    } else {
      running = true;
      catImg.style.display = 'none';
      catVideo.style.left = posX + 'px';
      catVideo.style.top = posY + 'px';
      catVideo.style.display = 'block';
      audio.play().catch(() => {});
      animate();
    }
  }

  function despawnAnimation() {
    if (despawning) return;

    despawning = true;
    deathSfx.play().catch(() => {});

    if (running) {
      cancelAnimationFrame(animationFrameId);
      audio.pause();
    }

    spawned = false;
    running = false;

    catVideo.style.display = 'none';
    catImg.style.display = 'none';

    icon.src = ASSETS.iconSpawnedSrc;
    despawning = false;
  }

  function toggleSpawn() {
    if (spawned) {
      despawnAnimation();
    } else {
      spawned = true;
      catImg.style.display = 'block';
      catVideo.style.display = 'none';
      posX = (window.innerWidth - 100) / 2;
      posY = (window.innerHeight - 100) / 2;
      catImg.style.left = posX + 'px';
      catImg.style.top = posY + 'px';
      catVideo.style.left = posX + 'px';
      catVideo.style.top = posY + 'px';
      summonSfx.play().catch(() => {});
      icon.src = ASSETS.iconSrc;
    }
  }

  catImg.addEventListener('click', toggleRunning);
  catVideo.addEventListener('click', toggleRunning);

  window.oiiaCatElement.img = catImg;
  window.oiiaCatElement.video = catVideo;
  window.oiiaCatElement.audio = audio;
  window.oiiaCatElement.summonSfx = summonSfx;
  window.oiiaCatElement.deathSfx = deathSfx;

  const icon = document.createElement('img');
  icon.src = ASSETS.iconSpawnedSrc; 
  icon.style.position = 'fixed';
  icon.style.bottom = '10px';
  icon.style.right = '10px';
  icon.style.width = '30px';
  icon.style.height = '30px';
  icon.style.cursor = 'pointer';
  icon.style.zIndex = '999999';
  document.body.appendChild(icon);

  icon.addEventListener('click', toggleSpawn);

  window.oiiaCatElement.icon = icon;
})();