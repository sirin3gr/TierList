// ===== SELECTION DES ELEMENTS
const poolImages = document.getElementById('pool-images');
const btnReset = document.getElementById('btn-reset');
const inputUpload = document.getElementById('input-upload');
const tierZones = document.querySelectorAll('.tier-zone');
let tierItems = document.querySelectorAll('.tier-item');

let elementEnDrag = null;
let compteurUpload = 0;

// ===== COMPTEUR D'IMAGES PAR TIER
function mettreAJourCompteurs() {
    tierZones.forEach(function(zone) {
        const nbImages = zone.querySelectorAll('.tier-item').length;
        zone.setAttribute('data-count', nbImages);
    });
}

// ===== GESTIONNAIRES D'EVENEMENTS DRAG & DROP
function handleDragStart(e) {
    elementEnDrag = e.target;
    e.target.classList.add('dragging');
    e.dataTransfer.setData('text/plain', e.target.id);
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    elementEnDrag = null;
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDragEnter(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    
    const id = e.dataTransfer.getData('text/plain');
    const image = document.getElementById(id);
    
    if (image) {
        e.currentTarget.appendChild(image);
        mettreAJourCompteurs();
    }
}

// ===== ATTACHER LES EVENEMENTS
function attacherDragEvents(image) {
    image.addEventListener('dragstart', handleDragStart);
    image.addEventListener('dragend', handleDragEnd);
    
    // Double-clic renvoie l'image dans le pool
    image.addEventListener('dblclick', function() {
        poolImages.appendChild(image);
        mettreAJourCompteurs();
    });
}

// Attacher sur toutes les images de départ
tierItems.forEach(function(image) {
    attacherDragEvents(image);
});

// Attacher les events de drop sur chaque zone de Tier
tierZones.forEach(function(zone) {
    zone.addEventListener('dragover', handleDragOver);
    zone.addEventListener('dragenter', handleDragEnter);
    zone.addEventListener('dragleave', handleDragLeave);
    zone.addEventListener('drop', handleDrop);
});

// Attacher les events de drop sur le Pool
poolImages.addEventListener('dragover', handleDragOver);
poolImages.addEventListener('dragenter', handleDragEnter);
poolImages.addEventListener('dragleave', handleDragLeave);
poolImages.addEventListener('drop', handleDrop);

// ===== BOUTON RESET
btnReset.addEventListener('click', function() {
    if (!confirm("Remettre toutes les images dans le pool?")) {
        return;
    }
    
    const toutesLesImages = document.querySelectorAll('.tier-item');
    toutesLesImages.forEach(function(image) {
        poolImages.appendChild(image);
    });
    
    // Feedback visuel (bordure verte temporaire)
    poolImages.style.borderColor = '#66bb6a';
    setTimeout(function() {
        poolImages.style.borderColor = '';
    }, 500);
    
    mettreAJourCompteurs();
});

// ===== UPLOAD D'IMAGES (FileReader)
inputUpload.addEventListener('change', function(e) {
    const fichiers = e.target.files;
    
    for (let i = 0; i < fichiers.length; i++) {
        const fichier = fichiers[i];
        
        if (!fichier.type.startsWith('image/')) {
            continue; // Ignore si ce n'est pas une image
        }
        
        const reader = new FileReader();
        
        reader.onload = function(event) {
            const img = document.createElement('img');
            img.src = event.target.result;
            img.alt = fichier.name.replace(/\.[^.]*$/, ''); // Retire l'extension pour le alt
            img.className = 'tier-item';
            img.draggable = true;
            img.id = 'upload-' + compteurUpload;
            compteurUpload++;
            
            attacherDragEvents(img);
            poolImages.appendChild(img);
        };
        
        reader.readAsDataURL(fichier);
    }
    // Reset l'input pour pouvoir ré-uploader les mêmes fichiers au besoin
    e.target.value = '';
});

// ===== INITIALISATION AU DEMARRAGE
mettreAJourCompteurs();