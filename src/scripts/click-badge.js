
    function hideBadge() {
        var badge = document.getElementById('clickBadge');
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
    
    // Fonction pour gérer l'accordéon
    function toggleAccordion(header) {
        // Fermer tous les autres accordéons
        const allHeaders = document.querySelectorAll('.accordion-header');
        const allContents = document.querySelectorAll('.accordion-content');
        const allIcons = document.querySelectorAll('.accordion-icon');
        
        const content = header.nextElementSibling;
        const icon = header.querySelector('.accordion-icon');
        
        // Vérifier si l'accordéon cliqué est déjà ouvert
        const isOpen = !content.classList.contains('hidden');
        
        // Fermer tous les accordéons
        allContents.forEach(c => c.classList.add('hidden'));
        allIcons.forEach(i => i.classList.remove('rotate'));
        
        // Si l'accordéon n'était pas ouvert, l'ouvrir
        if (!isOpen) {
            content.classList.remove('hidden');
            icon.classList.add('rotate');
        }
    }
