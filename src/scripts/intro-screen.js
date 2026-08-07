
    // Écran d'introduction animée : particules montantes + disparition auto/au clic
    (function () {
        var introEl = document.getElementById('introScreen');
        if (!introEl) return;

        var particlesHost = document.getElementById('introParticles');
        if (particlesHost) {
            var total = 22;
            for (var i = 0; i < total; i++) {
                var p = document.createElement('span');
                var left = Math.random() * 100;
                var delay = Math.random() * 2.6;
                var duration = 3 + Math.random() * 2.5;
                var drift = (Math.random() * 60 - 30) + 'px';
                p.style.left = left + '%';
                p.style.animationDelay = delay + 's';
                p.style.animationDuration = duration + 's';
                p.style.setProperty('--drift', drift);
                particlesHost.appendChild(p);
            }
        }

        var dismissed = false;
        function dismissIntro() {
            if (dismissed) return;
            dismissed = true;
            introEl.classList.add('intro-exit');
            setTimeout(function () {
                introEl.classList.add('hidden');
            }, 450);
        }

        setTimeout(dismissIntro, 3900);
        introEl.addEventListener('click', dismissIntro);
    })();
