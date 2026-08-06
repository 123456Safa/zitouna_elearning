
    // ⭐⭐⭐ SCRIPT CORRIGÉ - LOGIQUE DE DÉPLACEMENT UNIQUEMENT ⭐⭐⭐
    
    // Variable pour suivre si la modale a été déplacée
    var modalMovedToBody = false;
    
    // ✅ Fonction pour déplacer la modale directement dans le body
    // C'est LA SEULE correction nécessaire pour que le flou couvre tout l'écran
    function moveModalToBody() {
        if (modalMovedToBody) return; // Éviter les déplacements multiples
        
        var modal = document.getElementById('shubhaModal');
        
        if (modal && modal.parentElement !== document.body) {
            // ⭐ DÉPLACEMENT DIRECT DANS LE BODY ⭐
            document.body.appendChild(modal);
            modalMovedToBody = true;
        }
    }
    
    // ==== Fonction pour ouvrir la modale ====
    function openShubhaModal() {
        // ✅ Déplacer la modale dans le body avant de l'afficher
        moveModalToBody();
        
        var modal = document.getElementById('shubhaModal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    // ==== Fonction pour fermer la modale ====
    function closeShubhaModal() {
        var modal = document.getElementById('shubhaModal');
        if (modal) {
            modal.classList.add('hidden');
        }
        // ✅ AUCUNE modification du body - la barre de défilement reste intacte
    }

    // ==== Fermer la modale en cliquant à l'extérieur ====
    document.getElementById('shubhaModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeShubhaModal();
        }
    });

    // ==== Fermer avec la touche ESC ====
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeShubhaModal();
        }
    });

    // ==== Fonction pour cacher le badge de l'ayah ====
    function hideAyahBadge() {
        var badge = document.getElementById('ayahClickBadge');
        if (badge) {
            badge.style.transition = 'all 0.3s ease';
            badge.style.opacity = '0';
            badge.style.transform = 'scale(0.8)';
            
            // Supprimer complètement le badge après l'animation
            setTimeout(function() {
                badge.style.display = 'none';
            }, 300);
        }
    }

    // ==== Fonction de commutation des onglets ====
    function switchEvidenceTab(tabId) {
        document.querySelectorAll('.evidence-panel').forEach(function(panel) {
            panel.classList.remove('active');
        });
        document.querySelectorAll('.evidence-tab').forEach(function(tab) {
            tab.classList.remove('active');
        });
        document.getElementById('evidence-' + tabId).classList.add('active');
        document.querySelector('.evidence-tab[data-tab="' + tabId + '"]').classList.add('active');
    }
    
    // ✅ Déplacer la modale au chargement de la page
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', moveModalToBody);
    } else {
        moveModalToBody();
    }
